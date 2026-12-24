import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/router', () => ({ default: { push: vi.fn() } }))

import axiosRequest from '@/utils/axiosRequest'
import router from '@/router'

const mockAdapter = (data) => async (config) => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config
})

describe('axiosRequest', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('请求拦截器写入 JSON Content-Type，响应拦截器解包 data', async () => {
    localStorage.setItem('token', 'demo')
    let contentType
    axiosRequest.defaults.adapter = async (config) => {
      contentType = config.headers['Content-Type']
      return { data: { code: 1, data: { id: 1 } }, status: 200, statusText: 'OK', headers: {}, config }
    }

    const res = await axiosRequest.post('/user/login', { username: 'a' })

    expect(contentType).toBe('application/json;charset=utf-8')
    expect(res).toEqual({ code: 1, data: { id: 1 } })
    expect(router.push).not.toHaveBeenCalled()
  })

  it('没有 token 时请求拦截器跳转 /home', async () => {
    axiosRequest.defaults.adapter = mockAdapter({ ok: true })

    await axiosRequest.get('/ping')

    expect(router.push).toHaveBeenCalledWith('/home')
  })

  it('响应为 JSON 字符串时返回解析后的对象', async () => {
    localStorage.setItem('token', 'demo')
    axiosRequest.defaults.adapter = mockAdapter('{"code":1}')

    const res = await axiosRequest.get('/string')

    expect(res).toEqual({ code: 1 })
  })

  it('blob 响应直接返回原始数据', async () => {
    localStorage.setItem('token', 'demo')
    const blobData = { size: 3 }
    axiosRequest.defaults.adapter = mockAdapter(blobData)

    const res = await axiosRequest.get('/file', { responseType: 'blob' })

    expect(res).toBe(blobData)
  })
})
