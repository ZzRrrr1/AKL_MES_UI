<template>
  <div class="dashboard-editor-container">

    <!-- <panel-group @handleSetLineChartData="handleSetLineChartData" /> -->

    <el-row :gutter="32" style="padding:16px 16px 0;margin-bottom:32px;">
        <el-card>
            <div slot="header" class="clearfix">
                <span>生产进度</span>
            </div>
          <el-table
            v-loading="loading"
            :data="workorderList"
            row-key="workorderId"
            default-expand-all
            :tree-props="{children: 'children', hasChildren: 'hasChildren'}">
            <el-table-column label="工单编码" width="180" prop="workorderCode" >
              <template slot-scope="scope">
                <el-button
                  size="mini"
                  type="text"
                  @click="handleView(scope.row)"
                  v-hasPermi="['mes:pro:workorder:query']"
                >{{scope.row.workorderCode}}</el-button>
              </template>
            </el-table-column>
            <el-table-column label="订单编号" align="center" prop="sourceCode" />
            <el-table-column label="工单名称" align="center" prop="workorderName" :show-overflow-tooltip="true"/>
            <el-table-column label="产品编号" width="120" align="center" prop="productCode" />
            <el-table-column label="产品名称" align="center" prop="productName" :show-overflow-tooltip="true"/>
            <el-table-column label="规格型号" width="140" align="center" prop="productSpc" :show-overflow-tooltip="true"/>
            <el-table-column label="单位" width="140" align="center" prop="unitOfMeasure" />
            <el-table-column label="工单数量" width="100" align="center" prop="quantity" />
            <el-table-column label="已生产数量" width="100" align="center" prop="quantityProduced" />
            <el-table-column label="需求日期" align="center" prop="requestDate">
              <template slot-scope="scope">
                <span>{{ parseTime(scope.row.requestDate, '{y}-{m}-{d}') }}</span>
              </template>
            </el-table-column>
            <el-table-column label="工序进度" align="center" width="350">
              <template slot-scope="scope">
                  <div style="display: flex;width: 100%;overflow:auto;">
                  <div v-for="(item, index) in scope.row.routeHomg" style="flex-shrink: 0;">
                    <div style="display: flex">
                      <div style="line-height: 70px; text-align: center;color: #5e75ff;flex-shrink:0;" v-if="index != 0">--------</div>
                      <div style="display: flex; flex-direction: column;margin: 0 5px">
                        <el-progress :height="70" :width="70" type="circle" :percentage="parseFloat(((item.completeNumber/item.total)*100).toFixed(2))" :color="colors"></el-progress>
                        <el-tooltip class="item" effect="dark" :content="item.processName" placement="bottom">
                          <span style="display: inline-block;width: 55px;overflow: hidden;text-overflow: ellipsis;white-space: nowrap">{{ item.processName }}</span>
                        </el-tooltip>
                      </div>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
    </el-row>
    <!-- <el-row :gutter="16" style="display: flex; flex-wrap: wrap;">
      <el-col :span="24" style="display: flex; flex-wrap: wrap;">
        <div v-for="(item, index) in chartList" :key="index" style="margin-bottom: 32px; padding: 0 8px;">
          <el-card style="width: calc(33.333% - 16px); min-width: 400px; box-sizing: border-box;">
            <div slot="header" class="clearfix"> {{ item.chartName }}</div>
            <div style="padding: 16px;">
              <Chart :chartOptions="item.options" :api="item.api"></Chart>
            </div>
          </el-card>
        </div>
      </el-col>
    </el-row> -->


    <!-- 添加或修改生产工单对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="960px" @close="cancel" append-to-body>
      <el-form ref="form" :model="form" label-width="100px">
        <el-row>
          <el-col :span="16">
            <el-row>
              <el-col :span="16">
                <el-form-item label="工单编号" prop="workorderCode">
                  <el-input v-model="form.workorderCode" placeholder="请输入工单编号" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item  label-width="80">
                  <el-switch v-model="autoGenFlag"
                             active-color="#13ce66"
                             active-text="自动生成"
                             @change="handleAutoGenChange(autoGenFlag)" v-if="optType != 'view' && form.status =='PREPARE'">
                  </el-switch>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="工单名称" prop="workorderName">
                  <el-input v-model="form.workorderName" placeholder="请输入工单名称" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="12">
                <el-form-item label="来源类型" prop="orderSource">
                  <el-radio-group v-model="form.orderSource" disabled v-if="optType=='view'">
                    <el-radio
                      v-for="dict in dict.type.mes_workorder_sourcetype"
                      :key="dict.value"
                      :label="dict.value"
                    >{{dict.label}}</el-radio>
                  </el-radio-group>
                  <el-radio-group v-model="form.orderSource" v-else>
                    <el-radio
                      v-for="dict in dict.type.mes_workorder_sourcetype"
                      :key="dict.value"
                      :label="dict.value"
                    >{{dict.label}}</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="form.orderSource == 'ORDER'">
                <el-form-item label="订单编号" prop="sourceCode">
                  <el-input v-model="form.sourceCode" placeholder="请输入订单编号" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="工单类型" prop="workorderType">
                  <el-select v-model="form.workorderType" placeholder="请选择类型">
                    <el-option
                      v-for="dict in dict.type.mes_workorder_type"
                      :key="dict.value"
                      :label="dict.label"
                      :value="dict.value"
                    ></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-col>
          <el-col :span="8">
            <BarcodeImg ref="barcodeImg" :bussinessId="form.workorderId" :bussinessCode="form.workorderCode" barcodeType="WORKORDER"></BarcodeImg>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="产品编号" prop="productCode">
              <el-input v-model="form.productCode" placeholder="请选择产品" >
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品名称" prop="productName">
              <el-input v-model="form.productName" placeholder="请选择产品" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="规格型号" prop="productSpc">
              <el-input v-model="form.productSpc" placeholder="请选择产品" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" prop="unitName">
              <el-input v-model="form.unitName" placeholder="请选择产品" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="工单数量" prop="quantity">
              <el-input-number :min="1" :max="99999999" v-model="form.quantity" placeholder="请输入生产数量" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="需求日期" prop="requestDate">
              <el-date-picker clearable
                              v-model="form.requestDate"
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择需求日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
          </el-col>
        </el-row>
        <el-row v-if="form.orderSource == 'ORDER'">
          <el-col :span="12">
            <el-form-item label="客户编码" prop="clientCode">
              <el-input v-model="form.clientCode" placeholder="请选择客户" >
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户名称" prop="clientName">
              <el-input v-model="form.clientName" readonly="readonly" placeholder="请输入客户名称" />
            </el-form-item>
          </el-col>
          <el-col></el-col>
        </el-row>
        <el-row v-if="form.workorderType == 'OUTSOURCE' || form.workorderType == 'PURCHASE'">
          <el-col :span="12">
            <el-form-item label="供应商编码" prop="vendorCode">
              <el-input v-model="form.vendorCode" placeholder="请选择供应商" >
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商名称" prop="vendorName">
              <el-input v-model="form.vendorName" readonly="readonly" placeholder="请选择供应商" />
            </el-form-item>
          </el-col>
          <el-col></el-col>
        </el-row>
        <el-row>
          <el-col></el-col>
          <el-col></el-col>
          <el-col></el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-tabs type="border-card" v-if="form.workorderId != null" v-model="activeName" @tab-click="handleClickTab">
        <el-tab-pane label="BOM组成" name="bom">
          <Workorderbom ref="bomlist" :optType="optType" :workorder="form"></Workorderbom>
        </el-tab-pane>
        <el-tab-pane label="物料需求" name="item">
          <WorkorderItemList ref="itemlist"  :workorder="form" :itemStatus="itemStatus"></WorkorderItemList>
        </el-tab-pane>
      </el-tabs>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cancel">关 闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {getWorkorder, listWorkorder} from "@/api/mes/pro/workorder";
import Workorderbom from "@/views/mes/pro/workorder/bom/bom.vue";
import WorkorderItemList from "@/views/mes/pro/workorder/items/item.vue";
import {getHomeList} from "@/api/mes/pro/workorder";
// import {getMyCharts} from "@/api/mes/report/chart";
// import Chart from "./mes/report/chart/chart.vue"
// import PanelGroup from './dashboard/PanelGroup'
// import LineChart from './dashboard/LineChart'
// import RaddarChart from './dashboard/RaddarChart'
// import PieChart from './dashboard/PieChart'
// import BarChart from './dashboard/BarChart'
import BarcodeImg from "@/components/barcodeImg/index.vue"
const lineChartData = {
  newVisitis: {
    expectedData: [100, 120, 161, 134, 105, 160, 165],
    actualData: [120, 82, 91, 154, 162, 140, 145]
  },
  messages: {
    expectedData: [200, 192, 120, 144, 160, 130, 140],
    actualData: [180, 160, 151, 106, 145, 150, 130]
  },
  purchases: {
    expectedData: [80, 100, 121, 104, 105, 90, 100],
    actualData: [120, 90, 100, 138, 142, 130, 130]
  },
  shoppings: {
    expectedData: [130, 140, 141, 142, 145, 150, 160],
    actualData: [120, 82, 91, 154, 162, 140, 130]
  }
}

export default {
  name: 'Index',
  dicts: ['mes_order_status','mes_workorder_sourcetype','mes_workorder_type'],
  components: {
    // Chart,
    // PanelGroup,
    // LineChart,
    // RaddarChart,
    // PieChart,
    // BarChart,
    Workorderbom,
    WorkorderItemList,
    BarcodeImg
  },
  data() {
    return {
      itemStatus: false,
      activeName: 'bom',
      // 是否显示弹出层
      optType: undefined,
      open: false,
      loading: true,
      queryParams: {status:'CONFIRMED'},
      workorderList: [],
      chartList: [],
      lineChartData: lineChartData.newVisitis,
        // 弹出层标题
        title: "",
          // 表单参数
      form: {},
      formStatus: "parent",
      // 生成工单后的表单
      secondaryForm: {},
      primaryForm: {},
      colors: [
        {color: '#f56c6c', percentage: 20},
        {color: '#e6a23c', percentage: 40},
        {color: '#5cb87a', percentage: 60},
        {color: '#1989fa', percentage: 80},
        {color: '#6f7ad3', percentage: 100}
      ]
    }
  },
  created(){
      this.getList();
      // this.getCharts();
  },
  methods: {
    handleClickTab(tab) {
      if (tab.name == 'item') {
        this.itemStatus = true
      } else {
        this.itemStatus = false
      }
    },
    // 查询明细按钮操作
    handleView(row){
      this.reset();
      this.getTreeselect();
      const workorderId = row.workorderId || this.ids;
      getWorkorder(workorderId).then(response => {
        this.form = response.data
        this.open = true;
        this.$nextTick(() => {
          this.$refs.barcodeImg.getBarcode();

        })
        this.title = "查看工单信息";
        this.optType = "view";
      });
    },
    /** 查询生产工单下拉树结构 */
    getTreeselect() {
      listWorkorder().then(response => {
        this.workorderOptions = [];
        const data = { workorderId: 0, workorderName: '顶级节点', children: [] };
        data.children = this.handleTree(response.data, "workorderId", "parentId");
        this.workorderOptions.push(data);
      });
    },
    // 表单重置
    reset() {
      this.form = {
        workorderId: null,
        workorderCode: null,
        workorderName: null,
        workorderType: 'SELF',
        orderSource: null,
        sourceCode: null,
        productId: null,
        productCode: null,
        productName: null,
        productSpc: null,
        unitOfMeasure: null,
        quantity: null,
        quantityProduced: null,
        quantityChanged: null,
        quantityScheduled: null,
        clientId: null,
        clientCode: null,
        clientName: null,
        vendorId: null,
        vendorCode: null,
        vendorName: null,
        requestDate: null,
        parentId: null,
        status: "PREPARE",
        remark: null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null
      };
      this.autoGenFlag = false;
      this.resetForm("form");
    },
        // 取消按钮
        cancel() {
      if (this.formStatus == 'parent') {
        this.open = false;
        this.reset();
      } else {
        this.reset()
        this.formStatus = 'parent'
        this.getTreeselect();
        const workorderId = this.primaryForm.workorderId;
        getWorkorder(workorderId).then(response => {
          this.form = response.data
          this.open = true;
          this.$nextTick(() => {
            this.$refs.barcodeImg.getBarcode();

          })
          this.title = "查看工单信息";
          this.optType = "view";
        });
      }

    },
    getList() {
      this.loading = true;
      getHomeList(this.queryParams).then(response => {
        this.workorderList = response.data;
        this.loading = false;
      });
    },
    // getCharts(){
    //   getMyCharts().then(response => {
    //     this.chartList = response.data.map(item => {
    //         if(typeof item.options === 'string'){
    //           try{
    //             item.options = JSON.parse(item.options);
    //           } catch(e) {
    //             console.log(e);
    //             item.options = {};
    //           }
    //         }
    //         return item;
    //       });;
    //   });
    // },
    // handleSetLineChartData(type) {
    //   this.lineChartData = lineChartData[type]
    // }
  }
}
</script>

<style lang="scss" scoped>
.dashboard-editor-container {
  padding: 32px;
  background-color: rgb(240, 242, 245);
  position: relative;

  .chart-wrapper {
    background: #fff;
    padding: 16px 16px 0;
    margin-bottom: 32px;
  }
}

.el-card {
  flex: 1 1 calc(33.333% - 16px); /* 每个卡片占据三分之一的宽度 */
  margin-bottom: 32px;
  box-sizing: border-box;
  min-width: 400px;
}

@media (max-width: 1200px) {
  .el-card {
    flex: 1 1 calc(50% - 16px); /* 在较小的屏幕上每个卡片占据一半的宽度 */
  }
}

@media (max-width: 768px) {
  .el-card {
    flex: 1 1 100%; /* 在更小的屏幕上每个卡片占据整行的宽度 */
  }
}


@media (max-width:1024px) {
  .chart-wrapper {
    padding: 8px;
  }
}
</style>
