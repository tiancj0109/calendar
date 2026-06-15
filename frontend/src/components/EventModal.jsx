import React, { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon, Clock, AlignLeft, Tag } from 'lucide-react';
import { format } from 'date-fns';
import api from '../utils/api';

export default function EventModal({ isOpen, onClose, onSuccess, categories, defaultDate }) {
    const [formData, setFormData] = useState({
        title: '',
        date: '',
        time: '',
        category_id: '',
        description: ''
    });

    useEffect(() => {
        if (isOpen && defaultDate) {
            setFormData(prev => ({
                ...prev,
                date: format(defaultDate, 'yyyy-MM-dd')
            }));
        }
    }, [isOpen, defaultDate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/events', formData);
            onSuccess();
            onClose();
            setFormData({ title: '', date: '', time: '', category_id: '', description: '' });
        } catch (error) {
            alert('创建失败');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl transform transition-all">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900">新建事件</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <input
                            type="text"
                            placeholder="事件标题 / 朋友名字"
                            required
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            className="w-full text-lg font-medium border-b-2 border-gray-100 focus:border-blue-500 outline-none py-2 px-1"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="relative">
                            <CalendarIcon className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                            <input
                                type="date"
                                required
                                value={formData.date}
                                onChange={e => setFormData({ ...formData, date: e.target.value })}
                                className="w-full pl-10 p-2.5 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div className="relative">
                            <Clock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                            <input
                                type="time"
                                value={formData.time}
                                onChange={e => setFormData({ ...formData, time: e.target.value })}
                                className="w-full pl-10 p-2.5 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div className="relative">
                        <Tag className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <select
                            value={formData.category_id}
                            onChange={e => setFormData({ ...formData, category_id: e.target.value })}
                            className="w-full pl-10 p-2.5 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                        >
                            <option value="">选择分类</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="relative">
                        <AlignLeft className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <textarea
                            placeholder="备注 / 邮件内容补充"
                            rows="3"
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            className="w-full pl-10 p-2.5 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        ></textarea>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-colors shadow-lg shadow-blue-200 mt-2"
                    >
                        创建日程
                    </button>
                </form>
            </div>
        </div>
    );
}
