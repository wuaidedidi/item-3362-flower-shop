import { useState, useEffect } from 'react'
import { UserCircle, Save, Lock, Eye, EyeOff } from 'lucide-react'
import { userApi } from '../api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function Profile() {
  const user = useAuthStore((s) => s.user)
  const updateUser = useAuthStore((s) => s.updateUser)
  const [tab, setTab] = useState('info')
  const [form, setForm] = useState({ nickname: '', email: '', phone: '', avatar: '' })
  const [pwdForm, setPwdForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' })
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pwdSaving, setPwdSaving] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({ nickname: user.nickname || '', email: user.email || '', phone: user.phone || '', avatar: user.avatar || '' })
    }
  }, [user])

  const validateInfo = () => {
    if (!form.nickname.trim()) { toast.error('请输入昵称'); return false }
    if (form.email && !/^[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(form.email)) { toast.error('邮箱格式不正确'); return false }
    if (form.phone && !/^1[3-9]\d{9}$/.test(form.phone)) { toast.error('手机号格式不正确'); return false }
    return true
  }

  const handleUpdateInfo = async () => {
    if (!validateInfo()) return
    setSaving(true)
    try {
      const res = await userApi.updateMe({ ...form, email: form.email || null, phone: form.phone || null })
      updateUser(res.data)
      toast.success('个人信息更新成功')
    } catch { /* handled */ } finally { setSaving(false) }
  }

  const handleUpdatePwd = async () => {
    if (!pwdForm.oldPassword.trim()) return toast.error('请输入旧密码')
    if (!pwdForm.newPassword.trim()) return toast.error('请输入新密码')
    if (pwdForm.newPassword.length < 6) return toast.error('新密码至少6个字符')
    if (pwdForm.newPassword !== pwdForm.confirmPassword) return toast.error('两次密码输入不一致')
    setPwdSaving(true)
    try {
      await userApi.updatePassword({ oldPassword: pwdForm.oldPassword, newPassword: pwdForm.newPassword })
      toast.success('密码修改成功')
      setPwdForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
    } catch { /* handled */ } finally { setPwdSaving(false) }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">个人中心</h2>
        <p className="text-sm text-gray-500 mt-1">管理您的个人信息和账号安全</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center gap-6 p-6 bg-gradient-to-r from-pink-50 to-rose-50 border-b border-gray-100">
          <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-rose-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-rose-500/20">
            {(user?.nickname || user?.username || '?')[0]}
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">{user?.nickname || user?.username}</h3>
            <p className="text-sm text-gray-500 mt-0.5">@{user?.username}</p>
            <span className={`inline-flex mt-2 px-3 py-0.5 rounded-full text-xs font-medium ${user?.role === 'ADMIN' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
              {user?.role === 'ADMIN' ? '管理员' : '普通用户'}
            </span>
          </div>
        </div>

        <div className="flex border-b border-gray-100">
          <button onClick={() => setTab('info')}
            className={`flex items-center gap-2 px-6 py-3.5 text-sm font-medium border-b-2 transition-colors ${tab === 'info' ? 'border-rose-500 text-rose-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <UserCircle className="w-4 h-4" /> 基本信息
          </button>
          <button onClick={() => setTab('password')}
            className={`flex items-center gap-2 px-6 py-3.5 text-sm font-medium border-b-2 transition-colors ${tab === 'password' ? 'border-rose-500 text-rose-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Lock className="w-4 h-4" /> 修改密码
          </button>
        </div>

        <div className="p-6">
          {tab === 'info' ? (
            <div className="space-y-5 fade-in">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">用户名</label>
                <input value={user?.username || ''} disabled
                  className="w-full px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-500 cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">昵称 <span className="text-red-400">*</span></label>
                <input value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all" placeholder="请输入昵称" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">邮箱</label>
                  <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all" placeholder="选填" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">手机号</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all" placeholder="选填" />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button onClick={handleUpdateInfo} disabled={saving}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl text-sm font-medium hover:from-pink-600 hover:to-rose-600 transition-all disabled:opacity-50 shadow-lg shadow-rose-500/25">
                  <Save className="w-4 h-4" /> {saving ? '保存中...' : '保存修改'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5 fade-in max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">旧密码 <span className="text-red-400">*</span></label>
                <div className="relative">
                  <input type={showOld ? 'text' : 'password'} value={pwdForm.oldPassword} onChange={(e) => setPwdForm({ ...pwdForm, oldPassword: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all pr-11" placeholder="请输入旧密码" autoComplete="current-password" />
                  <button type="button" onClick={() => setShowOld(!showOld)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">新密码 <span className="text-red-400">*</span></label>
                <div className="relative">
                  <input type={showNew ? 'text' : 'password'} value={pwdForm.newPassword} onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all pr-11" placeholder="至少6个字符" autoComplete="new-password" />
                  <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">确认新密码 <span className="text-red-400">*</span></label>
                <input type="password" value={pwdForm.confirmPassword} onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all" placeholder="再次输入新密码" autoComplete="new-password" />
              </div>
              <div className="flex justify-end pt-2">
                <button onClick={handleUpdatePwd} disabled={pwdSaving}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl text-sm font-medium hover:from-pink-600 hover:to-rose-600 transition-all disabled:opacity-50 shadow-lg shadow-rose-500/25">
                  <Lock className="w-4 h-4" /> {pwdSaving ? '修改中...' : '修改密码'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
