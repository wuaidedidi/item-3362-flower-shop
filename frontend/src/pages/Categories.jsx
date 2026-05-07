import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2, Tags } from 'lucide-react'
import { categoryApi } from '../api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import toast from 'react-hot-toast'

const emptyForm = { name: '', description: '', sortOrder: 0, status: 1 }

export default function Categories() {
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState({ open: false, id: null })
  const [deleting, setDeleting] = useState(false)

  useEffect(() => { loadData() }, [page, search])

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await categoryApi.list({ page, size: 10, keyword: search || undefined })
      setList(res.data.records)
      setTotal(res.data.total)
    } catch { /* handled */ } finally { setLoading(false) }
  }

  const openCreate = () => { setEditId(null); setForm(emptyForm); setModalOpen(true) }
  const openEdit = (item) => {
    setEditId(item.id)
    setForm({ name: item.name, description: item.description || '', sortOrder: item.sortOrder || 0, status: item.status })
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('请输入分类名称')
    setSaving(true)
    try {
      if (editId) { await categoryApi.update(editId, form) } else { await categoryApi.create(form) }
      toast.success(editId ? '更新成功' : '创建成功')
      setModalOpen(false); loadData()
    } catch { /* handled */ } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await categoryApi.delete(confirm.id); toast.success('删除成功'); setConfirm({ open: false, id: null }); loadData() }
    catch { /* handled */ } finally { setDeleting(false) }
  }

  const totalPages = Math.ceil(total / 10)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">分类管理</h2>
          <p className="text-sm text-gray-500 mt-1">共 {total} 个分类</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl text-sm font-medium hover:from-pink-600 hover:to-rose-600 transition-all shadow-lg shadow-rose-500/25">
          <Plus className="w-4 h-4" /> 新增分类
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all placeholder:text-gray-400"
          placeholder="搜索分类名称..." />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/80">
                <th className="text-left px-6 py-3.5 font-medium text-gray-500">分类名称</th>
                <th className="text-left px-6 py-3.5 font-medium text-gray-500">描述</th>
                <th className="text-left px-6 py-3.5 font-medium text-gray-500">排序</th>
                <th className="text-left px-6 py-3.5 font-medium text-gray-500">状态</th>
                <th className="text-right px-6 py-3.5 font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center py-12 text-gray-400">加载中...</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-12 text-gray-400">
                  <Tags className="w-10 h-10 mx-auto mb-2 text-gray-300" />暂无数据
                </td></tr>
              ) : list.map((item) => (
                <tr key={item.id} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-3.5 font-medium text-gray-800">{item.name}</td>
                  <td className="px-6 py-3.5 text-gray-600 max-w-xs truncate">{item.description || '-'}</td>
                  <td className="px-6 py-3.5 text-gray-600">{item.sortOrder}</td>
                  <td className="px-6 py-3.5">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${item.status === 1 ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                      {item.status === 1 ? '启用' : '禁用'}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500 transition-colors"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => setConfirm({ open: true, id: item.id })} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100">
            <span className="text-sm text-gray-500">共 {total} 条</span>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${page === i + 1 ? 'bg-rose-500 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>{i + 1}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editId ? '编辑分类' : '新增分类'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">分类名称 <span className="text-red-400">*</span></label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all" placeholder="请输入分类名称" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">描述</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all resize-none" placeholder="分类描述..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">排序</label>
              <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} min="0"
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">状态</label>
              <div className="flex gap-4 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={form.status === 1} onChange={() => setForm({ ...form, status: 1 })} className="w-4 h-4 text-rose-500 focus:ring-rose-500" /><span className="text-sm text-gray-600">启用</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={form.status === 0} onChange={() => setForm({ ...form, status: 0 })} className="w-4 h-4 text-rose-500 focus:ring-rose-500" /><span className="text-sm text-gray-600">禁用</span>
                </label>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">取消</button>
            <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl hover:from-pink-600 hover:to-rose-600 transition-all disabled:opacity-50">
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={confirm.open} onClose={() => setConfirm({ open: false, id: null })} onConfirm={handleDelete} loading={deleting}
        title="删除确认" message="确定要删除这个分类吗？此操作不可恢复。" />
    </div>
  )
}
