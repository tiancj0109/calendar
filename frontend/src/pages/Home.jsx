import React, { useState, useEffect } from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { format, isSameDay, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Plus, Bell, Clock, Trash2 } from 'lucide-react';
import { Lunar, Solar } from 'lunar-javascript';
import api from '../utils/api';
import EventModal from '../components/EventModal';

export default function Home() {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [events, setEvents] = useState([]);
    const [categories, setCategories] = useState([]);
    const [stats, setStats] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchEvents();
        fetchCategories();
        fetchStats();
    }, []);

    const fetchEvents = async () => {
        try {
            const res = await api.get('/events');
            setEvents(res.data);
        } catch (error) {
            console.error("Failed to fetch events", error);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            setCategories(res.data);
        } catch (error) {
            console.error("Failed to fetch categories", error);
        }
    };

    const fetchStats = async () => {
        try {
            const res = await api.get('/stats');
            setStats(res.data);
        } catch (error) {
            console.error("Failed to fetch stats", error);
        }
    };

    const handleDeleteEvent = async (id) => {
        if (confirm('确定要删除这个事件吗？')) {
            await api.delete(`/events/${id}`);
            fetchEvents();
            fetchStats();
        }
    };

    const selectedDateEvents = events.filter(event =>
        isSameDay(parseISO(event.date), selectedDate)
    );

    const [historyPage, setHistoryPage] = useState(1);
    const historyEvents = events
        .filter(event => new Date(event.date) < new Date().setHours(0, 0, 0, 0))
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    const historyTotalPages = Math.ceil(historyEvents.length / 20);

    const upcomingEvents = events
        .filter(event => new Date(event.date) >= new Date().setHours(0, 0, 0, 0))
        .slice(0, 5);

    const modifiers = {
        hasEvent: (date) => events.some(event => isSameDay(parseISO(event.date), date))
    };

    const modifiersStyles = {
        hasEvent: {
            fontWeight: 'bold',
            textDecoration: 'underline',
            color: '#2563eb'
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">我的日程</h1>
                    <p className="text-gray-500 mt-1">{format(new Date(), 'yyyy年MM月dd日 EEEE', { locale: zhCN })}</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl shadow-lg shadow-blue-200 flex items-center gap-2 transition-all transform hover:scale-105"
                >
                    <Plus className="w-5 h-5" />
                    新建事件
                </button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Calendar */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <style>{`
                            .rdp { --rdp-cell-size: 60px; --rdp-accent-color: #2563eb; margin: 0; }
                            .rdp-day_selected:not([disabled]) { background-color: #2563eb; }
                            .rdp-day { height: 60px; }
                            .rdp-button_reset { width: 100%; height: 100%; }
                        `}</style>
                        <DayPicker
                            mode="single"
                            required
                            selected={selectedDate}
                            onSelect={(date) => date && setSelectedDate(date)}
                            locale={zhCN}
                            modifiers={modifiers}
                            modifiersStyles={modifiersStyles}
                            className="w-full flex justify-center"
                            components={{
                                DayButton: (props) => {
                                    const { day, modifiers, children, ...buttonProps } = props;
                                    const date = day.date;
                                    const solar = Solar.fromDate(date);
                                    const lunar = solar.getLunar();
                                    const solarTerm = lunar.getJieQi();

                                    // Priorities: Solar Festival > Lunar Festival > Solar Term > Lunar Day
                                    let lunarText = lunar.getDayInChinese();
                                    let isFestival = false;

                                    // Festivals logic
                                    const festivals = lunar.getFestivals();
                                    const solarFestivals = solar.getFestivals();

                                    if (solarFestivals.length > 0) {
                                        lunarText = solarFestivals[0];
                                        isFestival = true;
                                    } else if (festivals.length > 0) {
                                        lunarText = festivals[0];
                                        isFestival = true;
                                    } else if (solarTerm) {
                                        lunarText = solarTerm;
                                        isFestival = true; // Treat solar terms as special
                                    }

                                    // Special case for Lunar 1st
                                    if (lunar.getDay() === 1 && !isFestival) {
                                        lunarText = lunar.getMonthInChinese() + '月';
                                    }

                                    return (
                                        <button {...buttonProps} className={buttonProps.className + " flex flex-col items-center justify-center p-0"}>
                                            <span className="text-sm font-medium leading-none mb-1">{date.getDate()}</span>
                                            <span className={`text-[10px] leading-none transform scale-90 ${isFestival ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                                                {lunarText}
                                            </span>
                                        </button>
                                    );
                                }
                            }}
                        />
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-blue-600" />
                            {selectedDate && format(selectedDate, 'MM月dd日', { locale: zhCN })} 的安排
                        </h2>
                        <div className="space-y-3">
                            {selectedDateEvents.length === 0 ? (
                                <p className="text-gray-400 text-center py-8">今天没有安排哦</p>
                            ) : (
                                selectedDateEvents.map(event => (
                                    <div key={event.id} className="flex items-center p-4 bg-gray-50 rounded-xl hover:bg-blue-50 transition-colors group">
                                        <div className="w-1 h-10 rounded-full mr-4" style={{ backgroundColor: event.category_color || '#cbd5e1' }}></div>
                                        <div className="flex-1">
                                            <h3 className="font-medium text-gray-900">{event.title}</h3>
                                            <p className="text-sm text-gray-500 flex items-center gap-2">
                                                {event.time && <span className="bg-white px-2 py-0.5 rounded text-xs border border-gray-200">{event.time}</span>}
                                                {event.category_name}
                                            </p>
                                        </div>
                                        {event.is_sent && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full mr-2">已发送</span>}
                                        <button
                                            onClick={() => handleDeleteEvent(event.id)}
                                            className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Stats & Upcoming */}
                <div className="space-y-8">
                    {/* Stats */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-semibold mb-4">数据统计</h2>
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-blue-50 p-4 rounded-xl">
                                <p className="text-blue-600 text-sm font-medium">总事件</p>
                                <p className="text-2xl font-bold text-blue-900">{stats?.total_events || 0}</p>
                            </div>
                            <div className="bg-purple-50 p-4 rounded-xl">
                                <p className="text-purple-600 text-sm font-medium">即将到来</p>
                                <p className="text-2xl font-bold text-purple-900">{stats?.upcoming_events || 0}</p>
                            </div>
                        </div>
                        <div className="space-y-3">
                            {stats?.category_stats?.map((cat, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm">
                                    <span className="text-gray-600">{cat.name}</span>
                                    <span className="font-medium bg-gray-100 px-2 py-0.5 rounded-full">{cat.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Upcoming */}
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl shadow-lg text-white">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <Bell className="w-5 h-5" />
                            近期提醒
                        </h2>
                        <div className="space-y-4">
                            {upcomingEvents.map(event => (
                                <div key={event.id} className="bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                                    <div className="flex justify-between items-start mb-1">
                                        <h3 className="font-medium">{event.title}</h3>
                                        <span className="text-xs bg-white/20 px-2 py-0.5 rounded">{event.date && format(parseISO(event.date), 'MM/dd')}</span>
                                    </div>
                                    <p className="text-xs text-indigo-100 line-clamp-1">{event.description || '无描述'}</p>
                                </div>
                            ))}
                            {upcomingEvents.length === 0 && <p className="text-indigo-100 text-sm">近期没有提醒</p>}
                        </div>
                    </div>

                    {/* History */}
                    <div className="bg-gray-50 p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-700">
                            <Clock className="w-5 h-5" />
                            历史提醒
                        </h2>
                        <div className="space-y-4">
                            {historyEvents
                                .slice((historyPage - 1) * 20, historyPage * 20)
                                .map(event => (
                                    <div key={event.id} className="bg-white p-3 rounded-xl border border-gray-100 opacity-75">
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="font-medium text-gray-700">{event.title}</h3>
                                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{event.date && format(parseISO(event.date), 'MM/dd')}</span>
                                        </div>
                                        <p className="text-xs text-gray-500 line-clamp-1">{event.description || '无描述'}</p>
                                    </div>
                                ))}
                            {historyEvents.length === 0 &&
                                <p className="text-gray-400 text-sm">暂无历史提醒</p>
                            }
                        </div>
                        {historyTotalPages > 1 && (
                            <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                                <button
                                    onClick={() => setHistoryPage(p => Math.max(1, p - 1))}
                                    disabled={historyPage === 1}
                                    className="text-sm text-gray-600 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    上一页
                                </button>
                                <span className="text-xs text-gray-400">
                                    {historyPage} / {historyTotalPages}
                                </span>
                                <button
                                    onClick={() => setHistoryPage(p => Math.min(historyTotalPages, p + 1))}
                                    disabled={historyPage === historyTotalPages}
                                    className="text-sm text-gray-600 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    下一页
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <EventModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={() => {
                    fetchEvents();
                    fetchStats();
                }}
                categories={categories}
                defaultDate={selectedDate}
            />
        </div>
    );
}
