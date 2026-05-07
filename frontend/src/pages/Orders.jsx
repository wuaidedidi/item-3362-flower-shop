import { useState, useEffect } from 'react'
import { Plus, Search, Eye, Trash2, ShoppingCart, CheckCircle, Truck, XCircle } from 'lucide-react'
import { orderApi, customerApi, flowerApi } from '../api'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import toast from 'react-hot-toast'

const statusMap = {
  PENDING: { label: '待确认', color: 'bg-amber-50 text-amber-600' },
  CONFIRMED: { label: '已确认', color: 'bg-blue-50 text-blue-600' },
  DELIVERED: { label: '已交付', color: 'bg-green-50 text-green-600' },
  CANCELLED: { label: '已取消', color: 'bg-gray-100 text-gray-500' },
}

export default function Orders() {
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [customers, setCustomers] = useState([])
  const [flowers, setFlowers] = useState([])
  const [form, setForm] = useState({ customerId: '', remark: '', items: [{ flowerId: '', quantity: 1 }] })
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState({ open: false, id: null, action: '', status: '' })
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => { loadData() }, [page, search, filterStatus])

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await orderApi.list({ page, size: 10, orderNo: search || undefined, status: filterStatus || undefined })
      setList(res.data.records)
      setTotal(res.data.total)
    } catch { /* handled */ } finally { setLoading(false) }
  }

  const openCreate = async () => {
    try {
      const [custRes, flowerRes] = await Promise.all([customerApi.listAll(), flowerApi.listActive()])
      setCustomers(custRes.data)
      setFlowers(flowerRes.data)
      setForm({ customerId: '', remark: '', items: [{ flowerId: '', quantity: 1 }] })
      setCreateOpen(true)
    } catch { /* handled */ }
  }

  const openDetail = async (id) => {
    try {
      const res = await orderApi.get(id)
      setDetail(res.data)
      setDetailOpen(true)
    } catch { /* handled */ }
  }

  const addItem = () => setForm({ ...form, items: [...form.items, { flowerId: '', quantity: 1 }] })
  const removeItem = (idx) => { if (form.items.length > 1) setForm({ ...form, items: form.items.filter((_, i) => i !== idx) }) }
  const updateItem = (idx, field, value) => {
    const items = [...form.items]
    items[idx] = { ...items[idx], [field]: value }
    setForm({ ...form, items })
  }

  const handleCreate = async () => {
    if (!form.customerId) return toast.error('请选择客户')
    if (form.items.some((it) => !it.flowerId)) return toast.error('请选择鲜花')
    if (form.items.some((it) => !it.quantity || it.quantity < 1)) return toast.error('数量至少为1')
    setSaving(true)
    try {
      await orderApi.create({ customerId: Number(form.customerId), remark: form.remark, items: form.items.map((it) => ({ flowerId: Number(it.flowerId), quantity: Number(it.quantity) })) })
      toast.success('订单创建成功')
      setCreateOpen(false); loadData()
    } catch { /* handled */ } finally { setSaving(false) }
  }

  const handleStatusAction = (id, action, status) => {
    const msgs = { CONFIRMED: '确认此订单？', DELIVERED: '标记为已交付？', CANCELLED: '取消此订单？库存将恢复。' }
    setConfirm({ open: true, id, action: msgs[status], status })
  }

  const executeAction = async () => {
    setActionLoading(true)
    try {
      if (confirm.status === 'DELETE') {
        await orderApi.delete(confirm.id)
        toast.success('订单删除成功')
      } else {
        await orderApi.updateStatus(confirm.id, confirm.status)
        toast.success('订单状态更新成功')
      }
      setConfirm({ open: false, id: null, action: '', status: '' })
      loadData()
    } catch { /* handled */ } finally { setActionLoading(false) }
  }

  const getPreviewTotal = () => {
    return form.items.reduce((sum, it) => {
      const flower = flowers.find((f) => f.id === Number(it.flowerId))
      return sum + (flower ? flower.price * (it.quantity || 0) : 0)
    }, 0)
  }

  const totalPages = Math.ceil(total / 10)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">订单管理</h2>
          <p className="text-sm text-gray-500 mt-1">共 {total} 个订单</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl text-sm font-medium hover:from-pink-600 hover:to-rose-600 transition-all shadow-lg shadow-rose-500/25">
          <Plus className="w-4 h-4" /> 新建订单
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all placeholder:text-gray-400"
            placeholder="搜索订单号..." />
        </div>
        <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1) }}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all text-gray-600 pr-10 appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%239ca3af%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_12px_center]">
          <option value="">全部状态</option>
          <option value="PENDING">待确认</option>
          <option value="CONFIRMED">已确认</option>
          <option value="DELIVERED">已交付</option>
          <option value="CANCELLED">已取消</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/80">
                <th className="text-left px-6 py-3.5 font-medium text-gray-500">订单号</th>
                <th className="text-left px-6 py-3.5 font-medium text-gray-500">客户</th>
                <th className="text-left px-6 py-3.5 font-medium text-gray-500">金额</th>
                <th className="text-left px-6 py-3.5 font-medium text-gray-500">状态</th>
                <th className="text-left px-6 py-3.5 font-medium text-gray-500">创建人</th>
                <th className="text-left px-6 py-3.5 font-medium text-gray-500">创建时间</th>
                <th className="text-right px-6 py-3.5 font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="text-center py-12 text-gray-400">加载中...</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-12 text-gray-400">
                  <ShoppingCart className="w-10 h-10 mx-auto mb-2 text-gray-300" />暂无数据
                </td></tr>
              ) : list.map((item) => (
                <tr key={item.id} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-3.5 font-mono text-sm text-gray-800">{item.orderNo}</td>
                  <td className="px-6 py-3.5 text-gray-600">{item.customerName || '-'}</td>
                  <td className="px-6 py-3.5 text-rose-600 font-medium">¥{Number(item.totalAmount).toFixed(2)}</td>
                  <td className="px-6 py-3.5">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${statusMap[item.status]?.color}`}>
                      {statusMap[item.status]?.label}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-gray-600">{item.createdByName || '-'}</td>
                  <td className="px-6 py-3.5 text-gray-500 text-xs">{item.createdAt}</td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openDetail(item.id)} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500 transition-colors" title="查看"><Eye className="w-4 h-4" /></button>
                      {item.status === 'PENDING' && (
                        <button onClick={() => handleStatusAction(item.id, '确认', 'CONFIRMED')} className="p-1.5 rounded-lg hover:bg-green-50 text-gray-400 hover:text-green-500 transition-colors" title="确认"><CheckCircle className="w-4 h-4" /></button>
                      )}
                      {item.status === 'CONFIRMED' && (
                        <button onClick={() => handleStatusAction(item.id, '交付', 'DELIVERED')} className="p-1.5 rounded-lg hover:bg-emerald-50 text-gray-400 hover:text-emerald-500 transition-colors" title="交付"><Truck className="w-4 h-4" /></button>
                      )}
                      {(item.status === 'PENDING' || item.status === 'CONFIRMED') && (
                        <button onClick={() => handleStatusAction(item.id, '取消', 'CANCELLED')} className="p-1.5 rounded-lg hover:bg-orange-50 text-gray-400 hover:text-orange-500 transition-colors" title="取消"><XCircle className="w-4 h-4" /></button>
                      )}
                      {item.status === 'CANCELLED' && (
                        <button onClick={() => setConfirm({ open: true, id: item.id, action: '删除此订单？', status: 'DELETE' })} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors" title="删除"><Trash2 className="w-4 h-4" /></button>
                      )}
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

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="新建订单" width="max-w-2xl">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">客户 <span className="text-red-400">*</span></label>
              <select value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all pr-10 appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%239ca3af%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_12px_center]">
                <option value="">请选择客户</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name} {c.phone ? `(${c.phone})` : ''}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
              <input value={form.remark} onChange={(e) => setForm({ ...form, remark: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all" placeholder="选填" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-gray-700">订单明细 <span className="text-red-400">*</span></label>
              <button onClick={addItem} className="text-xs text-rose-500 hover:text-rose-600 font-medium">+ 添加商品</button>
            </div>
            <div className="space-y-2">
              {form.items.map((item, idx) => {
                const flower = flowers.find((f) => f.id === Number(item.flowerId))
                return (
                  <div key={idx} className="flex gap-3 items-center">
                    <select value={item.flowerId} onChange={(e) => updateItem(idx, 'flowerId', e.target.value)}
                      className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400 transition-all pr-10 appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%239ca3af%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_12px_center]">
                      <option value="">选择鲜花</option>
                      {flowers.map((f) => <option key={f.id} value={f.id}>{f.name} (¥{f.price} / 库存:{f.stock})</option>)}
                    </select>
                    <input type="number" value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', Number(e.target.value))} min="1"
                      className="w-20 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-center focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400" />
                    <span className="w-24 text-sm text-gray-600 text-right">{flower ? `¥${(flower.price * (item.quantity || 0)).toFixed(2)}` : '-'}</span>
                    {form.items.length > 1 && (
                      <button onClick={() => removeItem(idx)} className="p-1 text-gray-400 hover:text-red-500"><XCircle className="w-4 h-4" /></button>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="text-right mt-3 text-base font-semibold text-rose-600">
              合计: ¥{getPreviewTotal().toFixed(2)}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setCreateOpen(false)} className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">取消</button>
            <button onClick={handleCreate} disabled={saving} className="px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl hover:from-pink-600 hover:to-rose-600 transition-all disabled:opacity-50">
              {saving ? '创建中...' : '创建订单'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="订单详情" width="max-w-xl">
        {detail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">订单号：</span><span className="font-mono font-medium">{detail.orderNo}</span></div>
              <div><span className="text-gray-500">状态：</span><span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${statusMap[detail.status]?.color}`}>{statusMap[detail.status]?.label}</span></div>
              <div><span className="text-gray-500">客户：</span>{detail.customerName || '-'}</div>
              <div><span className="text-gray-500">联系电话：</span>{detail.customerPhone || '-'}</div>
              <div><span className="text-gray-500">创建人：</span>{detail.createdByName || '-'}</div>
              <div><span className="text-gray-500">创建时间：</span>{detail.createdAt}</div>
              {detail.remark && <div className="col-span-2"><span className="text-gray-500">备注：</span>{detail.remark}</div>}
            </div>
            <div className="border-t border-gray-100 pt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">订单明细</h4>
              <table className="w-full text-sm">
                <thead><tr className="bg-gray-50/80"><th className="text-left px-3 py-2 text-gray-500">鲜花</th><th className="text-right px-3 py-2 text-gray-500">单价</th><th className="text-right px-3 py-2 text-gray-500">数量</th><th className="text-right px-3 py-2 text-gray-500">小计</th></tr></thead>
                <tbody>
                  {detail.items?.map((it, i) => (
                    <tr key={i} className="border-t border-gray-50">
                      <td className="px-3 py-2">{it.flowerName}</td>
                      <td className="px-3 py-2 text-right">¥{Number(it.price).toFixed(2)}</td>
                      <td className="px-3 py-2 text-right">{it.quantity}</td>
                      <td className="px-3 py-2 text-right font-medium">¥{Number(it.subtotal).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="text-right mt-3 pt-3 border-t border-gray-100 text-base font-bold text-rose-600">
                总计: ¥{Number(detail.totalAmount).toFixed(2)}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={confirm.open} onClose={() => setConfirm({ open: false, id: null, action: '', status: '' })} onConfirm={executeAction} loading={actionLoading}
        title="操作确认" message={confirm.action} />
    </div>
  )
}
