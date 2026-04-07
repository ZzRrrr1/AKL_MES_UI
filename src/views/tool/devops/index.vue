<template>
  <div class="app-container">
    <el-row :gutter="10" class="mb8">
      <el-button
        type="primary"
        plain
        icon="el-icon-plus"
        size="mini"
        @click="handleOrder"
        v-hasPermi="['dv:checkrecordline:add']"
      >新建工单</el-button>
    </el-row>
  </div>
</template>

<script>

import { genOrder } from "@/api/devops/devops";

export default {
  name: "devops",
  components: {  },
  methods: {
      handleOrder(){
        genOrder().then(response =>{
          alert(response.data)
          });
        },
    }
  }
</script>
