import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import HomeView from '@/views/HomeView.vue'
import axiosRequest from '@/utils/axiosRequest'

vi.mock('@/utils/axiosRequest', () => ({
  default: { post: vi.fn(), get: vi.fn(), delete: vi.fn() }
}))

const factory = () => mount(HomeView, {
  global: {
    mocks: { $message: { error: vi.fn(), success: vi.fn() } },
    stubs: ['el-button', 'el-input', 'el-table', 'el-table-column', 'el-pagination', 'el-dialog', 'el-form', 'el-form-item']
  }
})

describe('HomeView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('创建时按分页参数查询数据并填充表格与分页信息', async () => {
    axiosRequest.get.mockResolvedValue({
      data: { records: [{ rank: 1, studentName: '张三' }], current: 1, total: 1 }
    })

    const wrapper = factory()
    await flushPromises()

    expect(axiosRequest.get).toHaveBeenCalledWith('/MergeDatabase', {
      params: { pageSize: 10, currentPage: 1 }
    })
    expect(wrapper.vm.tableData).toEqual([{ rank: 1, studentName: '张三' }])
    expect(wrapper.vm.pageTotal).toBe(1)
  })

  it('打开编辑弹窗时对当前行做深拷贝', async () => {
    axiosRequest.get.mockResolvedValue({ data: { records: [], current: 1, total: 0 } })
    const wrapper = factory()
    await flushPromises()

    const row = { rank: 2, studentName: '李四' }
    wrapper.vm.openDialog(row)

    expect(wrapper.vm.dialogVisible).toBe(true)
    expect(wrapper.vm.dialogData).toEqual(row)
    expect(wrapper.vm.dialogData).not.toBe(row)
  })
})
