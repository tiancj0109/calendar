import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Mail, Tag } from 'lucide-react';
import api from '../utils/api';

export default function Settings() {
    const [settings, setSettings] = useState({
        sender_email: '',
        auth_code: '',
        receiver_email: ''
    });
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState({ name: '', color: '#3b82f6', default_content: '', is_friend: false });

    useEffect(() => {
        fetchSettings();
        fetchCategories();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await api.get('/settings');
            setSettings(res.data);
        } catch (error) {
            console.error("Failed to fetch settings", error);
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

    const handleSettingsSave = async () => {
        try {
            await api.put('/settings', settings);
            alert('设置已保存');
            fetchSettings(); // Refresh to ensure masked password logic is consistent
        } catch (error) {
            alert('保存失败');
        }
    };

    const handleAddCategory = async () => {
        if (!newCategory.name) return;
        try {
            await api.post('/categories', newCategory);
            setNewCategory({ name: '', color: '#3b82f6', default_content: '', is_friend: false });
            fetchCategories();
        } catch (error) {
            alert('添加分类失败');
        }
    };

    const handleDeleteCategory = async (id) => {
        if (confirm('确定删除该分类吗？')) {
            await api.delete(`/categories/${id}`);
            fetchCategories();
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">设置</h1>

            <div className="space-y-8">
                {/* Email Settings */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <Mail className="w-5 h-5 text-blue-600" />
                        邮箱提醒设置
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">发送邮箱 (SMTP)</label>
                            <input
                                type="email"
                                value={settings.sender_email}
                                onChange={e => setSettings({ ...settings, sender_email: e.target.value })}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="例如: 845359998@qq.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">授权码 / 密码</label>
                            <input
                                type="password"
                                value={settings.auth_code}
                                onChange={e => setSettings({ ...settings, auth_code: e.target.value })}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="只写模式，不显示明文"
                            />
                            <p className="text-xs text-gray-400 mt-1">为了安全，此处仅显示掩码。如需修改请直接输入新密码。</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">接收通知邮箱</label>
                            <input
                                type="email"
                                value={settings.receiver_email}
                                onChange={e => setSettings({ ...settings, receiver_email: e.target.value })}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="例如: 15856092093@163.com"
                            />
                        </div>
                        <button
                            onClick={handleSettingsSave}
                            className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2"
                        >
                            <Save className="w-4 h-4" />
                            保存设置
                        </button>
                    </div>
                </div>

                {/* Category Settings */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <Tag className="w-5 h-5 text-purple-600" />
                        事件分类管理
                    </h2>

                    {/* Add New */}
                    <div className="bg-gray-50 p-4 rounded-xl mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            type="text"
                            placeholder="分类名称"
                            value={newCategory.name}
                            onChange={e => setNewCategory({ ...newCategory, name: e.target.value })}
                            className="p-2 border border-gray-200 rounded-lg"
                        />
                        <div className="flex gap-2">
                            <input
                                type="color"
                                value={newCategory.color}
                                onChange={e => setNewCategory({ ...newCategory, color: e.target.value })}
                                className="h-10 w-10 p-1 rounded-lg border border-gray-200 cursor-pointer"
                            />
                            <input
                                type="text"
                                placeholder="默认邮件内容 (可用 {name} 占位)"
                                value={newCategory.default_content}
                                onChange={e => setNewCategory({ ...newCategory, default_content: e.target.value })}
                                className="flex-1 p-2 border border-gray-200 rounded-lg"
                            />
                        </div>
                        <div className="flex items-center gap-2 md:col-span-2">
                            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={newCategory.is_friend}
                                    onChange={e => setNewCategory({ ...newCategory, is_friend: e.target.checked })}
                                    className="rounded text-blue-600 focus:ring-blue-500"
                                />
                                朋友/生日类 (自动带入名字)
                            </label>
                            <button
                                onClick={handleAddCategory}
                                className="ml-auto bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                            >
                                <Plus className="w-4 h-4" />
                                添加
                            </button>
                        </div>
                    </div>

                    {/* List */}
                    <div className="space-y-2">
                        {categories.map(cat => (
                            <div key={cat.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl hover:bg-gray-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }}></div>
                                    <span className="font-medium">{cat.name}</span>
                                    {cat.is_friend && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">朋友类</span>}
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-sm text-gray-400 truncate max-w-[200px]">{cat.default_content}</span>
                                    <button
                                        onClick={() => handleDeleteCategory(cat.id)}
                                        className="text-gray-400 hover:text-red-500"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
