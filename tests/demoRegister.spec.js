import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import demoRegister from '@/views/demoRegister.vue'
import axiosRequest from '@/utils/axiosRequest'

vi.mock('@/utils/axiosRequest', () => ({
  default: { post: vi.fn(), get: vi.fn(), delete: vi.fn() }
}))

const factory = () => mount(demoRegister, {
  global: {
    mocks: {
      $message: vi.fn(),
      $router: { push: vi.fn() }
    },
    stubs: ['el-form', 'el-form-item', 'el-input', 'el-button']
  }
})

describe('demoRegister', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('两次密码不一致时提示错误且不发送请求', async () => {
    const wrapper = factory()
    wrapper.vm.loginForm.username = 'alice'
    wrapper.vm.loginForm.password = '123456'
    wrapper.vm.loginForm.confirmPassword = '654321'
    wrapper.vm.userLogin()
    await flushPromises()

    expect(axiosRequest.post).not.toHaveBeenCalled()
    expect(wrapper.vm.$message).toHaveBeenCalledWith({ message: '两次密码不一致', type: 'error' })
  })

  it('注册成功时提示成功并跳转登录页', async () => {
    axiosRequest.post.mockResolvedValue({ code: 1 })
    const wrapper = factory()
    wrapper.vm.loginForm.username = 'alice'
    wrapper.vm.loginForm.password = '123456'
    wrapper.vm.loginForm.confirmPassword = '123456'
    wrapper.vm.userLogin()
    await flushPromises()

    expect(axiosRequest.post).toHaveBeenCalledWith('/user/login', wrapper.vm.loginForm)
    expect(wrapper.vm.$message).toHaveBeenCalledWith({ message: '注册成功', type: 'success' })
    expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/login')
  })

  it('注册失败时提示错误且不跳转', async () => {
    axiosRequest.post.mockResolvedValue({ code: 0 })
    const wrapper = factory()
    wrapper.vm.loginForm.username = 'alice'
    wrapper.vm.loginForm.password = '123456'
    wrapper.vm.loginForm.confirmPassword = '123456'
    wrapper.vm.userLogin()
    await flushPromises()

    expect(wrapper.vm.$message).toHaveBeenCalledWith({ message: '注册失败', type: 'error' })
    expect(wrapper.vm.$router.push).not.toHaveBeenCalled()
  })
})
