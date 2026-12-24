import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import demoLogin from '@/views/demoLogin.vue'
import axiosRequest from '@/utils/axiosRequest'

vi.mock('@/utils/axiosRequest', () => ({
  default: { post: vi.fn(), get: vi.fn(), delete: vi.fn() }
}))

const factory = () => mount(demoLogin, {
  global: {
    mocks: {
      $message: vi.fn(),
      $router: { push: vi.fn() }
    },
    stubs: ['el-form', 'el-form-item', 'el-input', 'el-button']
  }
})

describe('demoLogin', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    sessionStorage.clear()
  })

  it('登录成功时写入 token 并跳转首页', async () => {
    axiosRequest.post.mockResolvedValue({ code: 1, data: { id: 1, username: 'alice' } })
    const wrapper = factory()
    wrapper.vm.loginForm.username = 'alice'
    wrapper.vm.loginForm.password = '123456'
    wrapper.vm.userLogin()
    await flushPromises()

    expect(axiosRequest.post).toHaveBeenCalledWith('/user/login', wrapper.vm.loginForm)
    expect(sessionStorage.getItem('token')).toBe(JSON.stringify({ id: 1, username: 'alice' }))
    expect(wrapper.vm.$message).toHaveBeenCalledWith({ message: '登录成功', type: 'success' })
    expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/')
  })

  it('登录失败时提示错误且不跳转', async () => {
    axiosRequest.post.mockResolvedValue({ code: 0 })
    const wrapper = factory()
    wrapper.vm.userLogin()
    await flushPromises()

    expect(sessionStorage.getItem('token')).toBeNull()
    expect(wrapper.vm.$message).toHaveBeenCalledWith({ message: '登录失败', type: 'error' })
    expect(wrapper.vm.$router.push).not.toHaveBeenCalled()
  })

  it('请求异常时提示登录失败', async () => {
    axiosRequest.post.mockRejectedValue(new Error('network'))
    const wrapper = factory()
    wrapper.vm.userLogin()
    await flushPromises()

    expect(wrapper.vm.$message).toHaveBeenCalledWith({ message: '登录失败', type: 'error' })
    expect(wrapper.vm.$router.push).not.toHaveBeenCalled()
  })
})
