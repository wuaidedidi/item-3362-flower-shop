import { useState, useEffect } from 'react'
import { ShoppingCart, Flower2, UsersRound, TrendingUp, Package, DollarSign } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { dashboardApi } from '../api'

const COLORS = ['#e8526c', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899']

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const res = await dashboardApi.getStats()
      setStats(res.data)
    } catch { /* handled */ } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-3 border-rose-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const monthlySalesData = stats?.monthlySales?.map((item) => ({
    month: item.month?.includes('-') ? `${parseInt(item.month.split('-')[1])}月` : `${item.month}月`,
    sales: Number(item.total_sales || 0),
    orders: Number(item.order_count || 0),
  })) || []

  const categorySalesData = stats?.categorySales?.map((item) => ({
    name: item.category_name,
    value: Number(item.total_sales || 0),
  })) || []

  const cards = [
    { label: '总订单数', value: stats?.totalOrders || 0, icon: ShoppingCart, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50' },
    { label: '鲜花品种', value: stats?.totalFlowers || 0, icon: Flower2, color: 'from-pink-500 to-rose-500', bg: 'bg-pink-50' },
    { label: '客户总数', value: stats?.totalCustomers || 0, icon: UsersRound, color: 'from-emerald-500 to-green-600', bg: 'bg-emerald-50' },
    { label: '今日订单', value: stats?.todayOrders || 0, icon: Package, color: 'from-amber-500 to-orange-500', bg: 'bg-amber-50' },
    { label: '今日销售额', value: `¥${Number(stats?.todaySales || 0).toFixed(2)}`, icon: DollarSign, color: 'from-violet-500 to-purple-600', bg: 'bg-violet-50' },
    { label: '销售趋势', value: monthlySalesData.length > 0 ? '增长中' : '暂无', icon: TrendingUp, color: 'from-teal-500 to-cyan-600', bg: 'bg-teal-50' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">数据概览</h2>
        <p className="text-sm text-gray-500 mt-1">鲜花销售管理系统运营数据一览</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center mb-3`}>
              <card.icon className={`w-5 h-5 bg-gradient-to-r ${card.color} bg-clip-text`} style={{ color: card.color.includes('blue') ? '#3b82f6' : card.color.includes('pink') ? '#ec4899' : card.color.includes('emerald') ? '#10b981' : card.color.includes('amber') ? '#f59e0b' : card.color.includes('violet') ? '#8b5cf6' : '#14b8a6' }} />
            </div>
            <div className="text-xs text-gray-500 mb-1">{card.label}</div>
            <div className="text-lg font-bold text-gray-800">{card.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100">
          <h3 className="text-base font-semibold text-gray-800 mb-4">月度销售趋势</h3>
          <div className="h-72">
            {monthlySalesData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySalesData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '13px' }}
                    formatter={(value, name) => [name === 'sales' ? `¥${value}` : value, name === 'sales' ? '销售额' : '订单数']}
                  />
                  <Bar dataKey="sales" fill="#e8526c" radius={[6, 6, 0, 0]} name="sales" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">暂无销售数据</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <h3 className="text-base font-semibold text-gray-800 mb-4">分类销售占比</h3>
          <div className="h-72">
            {categorySalesData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categorySalesData} cx="50%" cy="45%" innerRadius={50} outerRadius={85} dataKey="value" paddingAngle={3}>
                    {categorySalesData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '13px' }}
                    formatter={(value) => [`¥${value}`, '销售额']}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">暂无数据</div>
            )}
            <div className="flex flex-wrap gap-2 mt-2 justify-center">
              {categorySalesData.map((item, i) => (
                <span key={i} className="flex items-center gap-1 text-xs text-gray-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  {item.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
