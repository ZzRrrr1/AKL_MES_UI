import request from '@/utils/request'

// 查询设备点检保养项目列表
export function listDvsubject(query) {
  return request({
    url: '/mes/dv/dvsubject/list',
    method: 'get',
    params: query
  })
}

// 查询设备点检保养项目详细
export function getDvsubject(subjectId) {
  return request({
    url: '/mes/dv/dvsubject/' + subjectId,
    method: 'get'
  })
}

// 新增设备点检保养项目
export function addDvsubject(data) {
  return request({
    url: '/mes/dv/dvsubject',
    method: 'post',
    data: data
  })
}

// 修改设备点检保养项目
export function updateDvsubject(data) {
  return request({
    url: '/mes/dv/dvsubject',
    method: 'put',
    data: data
  })
}

// 删除设备点检保养项目
export function delDvsubject(subjectId) {
  return request({
    url: '/mes/dv/dvsubject/' + subjectId,
    method: 'delete'
  })
}

// 根据方案ID查询项目列表
export function listDvsubjectByPlan(planId) {
  return request({
    url: '/mes/dv/dvsubject/listByPlan/' + planId,
    method: 'get'
  })
}
