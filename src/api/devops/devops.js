import request from '@/utils/request'

// 查询点检设备列表
export function genOrder() {
  return request({
    url: '/devops/genData/order',
    method: 'get'
  })
}
