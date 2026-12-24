import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import demoAside from '@/components/demoAside.vue'

describe('demoAside', () => {
  it('默认激活菜单与当前路由路径保持一致', () => {
    const wrapper = mount(demoAside, {
      global: {
        mocks: { $route: { path: '/showMessage' } },
        stubs: ['el-menu', 'el-sub-menu', 'el-menu-item-group', 'el-menu-item', 'el-icon', 'location', 'icon-menu', 'document', 'setting']
      }
    })

    expect(wrapper.vm.defaultPath).toBe('/showMessage')
  })
})
