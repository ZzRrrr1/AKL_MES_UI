<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="100px">
      <el-form-item label="维修单编号" prop="repairCode">
        <el-input
          v-model="queryParams.repairCode"
          placeholder="请输入维修单编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="维修单名称" prop="repairName">
        <el-input
          v-model="queryParams.repairName"
          placeholder="请输入维修单名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>

      <el-form-item label="设备编码" prop="machineryCode">
        <el-input
          v-model="queryParams.machineryCode"
          placeholder="请输入设备编码"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="设备名称" prop="machineryName">
        <el-input
          v-model="queryParams.machineryName"
          placeholder="请输入设备名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="维修结果" prop="repairResult">
        <el-select v-model="queryParams.repairResult" placeholder="请选择维修结果" clearable>
          <el-option
            v-for="dict in dict.type.mes_repair_result"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="单据状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择单据状态" clearable>
          <el-option
            v-for="dict in dict.type.mes_order_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['mes:dv:repair:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['mes:dv:repair:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['mes:dv:repair:remove']"
        >删除</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="repairList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="维修单编号" width="120px" align="center" prop="repairCode" />
      <el-table-column label="维修单名称" width="150px" align="center" prop="repairName" :show-overflow-tooltip="true"/>
      <el-table-column label="设备编码" align="center" prop="machineryCode" />
      <el-table-column label="设备名称" align="center" prop="machineryName" />
      <el-table-column label="报修日期" align="center" prop="requireDate" width="120">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.requireDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="维修完成日期" align="center" prop="finishDate" width="120">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.finishDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="验收日期" align="center" prop="confirmDate" width="120">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.confirmDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="维修结果" align="center" prop="repairResult">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.mes_repair_result" :value="scope.row.repairResult"/>
        </template>
      </el-table-column>
      <el-table-column label="维修人员" align="center" prop="acceptedName" />
      <el-table-column label="验收人员" align="center" prop="confirmName" />
      <el-table-column label="单据状态" align="center" prop="status">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.mes_order_status" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['mes:dv:repair:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['mes:dv:repair:remove']"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改设备维修单对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="960px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="120px">
        <el-row style="margin-bottom: 20px;">
          <el-col :span="24" style="text-align: right;">
            <!-- 扫描结果展示 -->
            <span v-if="scanResult" class="result-box" style="margin-right: 20px;">
              扫描结果: {{ scanResult }}
            </span>
            <el-button icon="el-icon-full-screen" style="float: right;" @click="handleScanner">扫描设备二维码</el-button>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="维修单编号" prop="repairCode">
              <el-input v-model="form.repairCode" placeholder="请输入维修单编号" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item  label-width="80">
              <el-switch v-model="autoGenFlag"
                         active-color="#13ce66"
                         active-text="自动生成"
                         @change="handleAutoGenChange(autoGenFlag)" v-if="optType != 'view'">
              </el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维修单名称" prop="repairName">
              <el-input v-model="form.repairName" placeholder="请输入维修单名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="设备编号" prop="machineryCode">
              <el-input v-model="form.machineryCode" placeholder="请选择设备" disabled >
                <el-button style="border-color: #46a6ff; background-color: #46a6ff;color: white;" slot="append" @click="handleMachineryAdd" icon="el-icon-search"></el-button>
              </el-input>
            </el-form-item>
            <MachinerySelectSingle ref="machinerySelect" @onSelected="onMachineryAdd"></MachinerySelectSingle>
          </el-col>
          <el-col :span="8">
            <el-form-item label="设备名称" prop="machineryName">
              <el-input v-model="form.machineryName" placeholder="请选择设备" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="品牌" prop="machineryBrand">
              <el-input v-model="form.machineryBrand" placeholder="请选择设备" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="报修日期" prop="requireDate">
              <el-date-picker clearable
                              v-model="form.requireDate"
                              style="width: 187px"
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择报修日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="维修完成日期" prop="finishDate">
              <el-date-picker clearable
                              v-model="form.finishDate"
                              style="width: 187px"
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择维修完成日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="验收日期" prop="confirmDate">
              <el-date-picker clearable
                              v-model="form.confirmDate"
                              style="width: 187px"
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择验收日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="维修结果">
              <el-radio-group v-model="form.repairResult">
                <el-radio
                  v-for="dict in dict.type.mes_repair_result"
                  :key="dict.value"
                  :label="dict.value"
                >{{dict.label}}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="维修人员" prop="acceptedName">
              <el-input v-model="form.acceptedName" placeholder="请输入维修人员" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="验收人员" prop="confirmName">
              <el-input v-model="form.confirmName" placeholder="请输入验收人员" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-divider v-if="form.repairId !=null" content-position="center">维修内容</el-divider>
      <el-card shadow="always" v-if="form.repairId !=null" class="box-card">
        <Repairline ref="line" :repairId="form.repairId" :optType="optType"></Repairline>
      </el-card>

      <div slot="footer" class="dialog-footer">
        <el-button type="primary" v-if="form.status =='PREPARE' && optType !='view'" @click="submitForm">提 交</el-button>
        <el-button type="success" v-if="form.status == 'APPROVING' && optType !='view'" @click="confirm">验收通过</el-button>
        <el-button type="danger" v-if="form.status == 'APPROVING' && optType !='view'" @click="reject">驳 回</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <el-dialog title="扫描设备二维码" :visible.sync="scannerOpen" width="960px" append-to-body @close="closeScanner">
      <!-- 二维码扫描组件 (默认隐藏) -->
      <div v-if="showScanner" class="scanner-container">
        <QRCodeScanner
          :video-list-index="videoListIndex"
          @scaned="handleScanResult"
          @update:videoListIndex="index => videoListIndex = index"
        />
        <!-- 返回按钮 -->
        <el-button @click="closeScanner" class="back-btn" >关闭摄像头</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listRepair, getRepair, delRepair, addRepair, updateRepair } from "@/api/mes/dv/repair";
import { getMachineryByCode } from "@/api/mes/dv/machinery";
import MachinerySelectSingle from "@/components/machinerySelect/single.vue";
import Repairline from './line.vue'
import {genCode} from "@/api/system/autocode/rule"
import QRCodeScanner from "@/components/QRCodeScanner/index.vue"

export default {
  name: "Repair",
  dicts: ['mes_repair_result', 'mes_order_status'],
  components: {Repairline,MachinerySelectSingle,QRCodeScanner},
  data() {
    return {
      showScanner: false, // 控制扫描组件显示/隐藏
      scanResult: '', // 扫描结果
      videoListIndex: 0, // 摄像头索引
      scannerOpen: false,
      autoGenFlag:false,
      optType: undefined,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 设备维修单表格数据
      repairList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        repairCode: null,
        repairName: null,
        machineryId: null,
        machineryCode: null,
        machineryName: null,
        machineryBrand: null,
        machinerySpec: null,
        machineryTypeId: null,
        requireDate: null,
        finishDate: null,
        confirmDate: null,
        repairResult: null,
        acceptedBy: null,
        confirmBy: null,
        status: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        repairCode: [
          { required: true, message: "维修单编号不能为空", trigger: "blur" },
          { max: 64, message: "字段过长", trigger: "blur" }
        ],
        repairName: [
          { max: 100, message: "字段过长", trigger: "blur" }
        ],
        machineryId: [
          { required: true, message: "设备ID不能为空", trigger: "blur" }
        ],
        machineryCode: [
          { required: true, message: "设备编码不能为空", trigger: "blur" }
        ],
        machineryName: [
          { required: true, message: "设备名称不能为空", trigger: "blur" }
        ],
        requireDate: [
          { required: true, message: "请选择报修日期", trigger: "blur" }
        ],
        remark: [
          { max: 250, message: '长度必须小于250个字符', trigger: 'blur' }
        ]
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    handleScanner(){
      this.showScanner = true
      this.scannerOpen = true
    },
    // 处理扫描结果
    handleScanResult(result) {
      this.scanResult = result
      // 扫描成功后可以关闭扫描界面
      this.closeScanner()

      var machineryCode = result.split('-').length > 1 ? result.split('-')[1] : result
      getMachineryByCode(machineryCode).then(response => {
        if (response.data) {
          this.form.machineryId = response.data.machineryId;
          this.form.machineryTypeId = response.data.machineryTypeId;
          this.form.machineryCode = response.data.machineryCode;
          this.form.machineryName = response.data.machineryName;
          this.form.machineryBrand = response.data.machineryBrand;
        }
      });
    },
    closeScanner(){
      this.showScanner = false
      this.scannerOpen = false
    },
    /** 查询设备维修单列表 */
    getList() {
      this.loading = true;
      listRepair(this.queryParams).then(response => {
        this.repairList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        repairId: null,
        repairCode: null,
        repairName: null,
        machineryId: null,
        machineryCode: null,
        machineryName: null,
        machineryBrand: null,
        machinerySpec: null,
        machineryTypeId: null,
        requireDate: null,
        finishDate: null,
        confirmDate: null,
        repairResult: "",
        acceptedName: null,
        confirmName: null,
        status: 'PREPARE',
        remark: null,
        attr1: null,
        attr2: null,
        attr3: null,
        attr4: null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null
      };
      this.autoGenFlag= false;
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.repairId)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加设备维修单";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const repairId = row.repairId || this.ids
      getRepair(repairId).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改设备维修单";
      });
    },
    /** 提交按钮 - 从草稿变为待验收 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          // 提交时变为待验收状态
          if (this.form.status === 'PREPARE' || !this.form.status) {
            this.form.status = 'APPROVING';
          }
          if (this.form.repairId != null) {
            updateRepair(this.form).then(response => {
              this.$modal.msgSuccess("提交成功，等待验收");
              this.open = false;
              this.getList();
            });
          } else {
            addRepair(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const repairIds = row.repairId || this.ids;
      this.$modal.confirm('是否确认删除设备维修单编号为"' + repairIds + '"的数据项？').then(function() {
        return delRepair(repairIds);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('dv/repair/export', {
        ...this.queryParams
      }, `repair_${new Date().getTime()}.xlsx`)
    },
    //设备资源选择弹出
    handleMachineryAdd(){
      this.$refs.machinerySelect.handleOpen(this.form.machineryId)
    },
    //设备资源选择回调
    onMachineryAdd(row){
      this.form.machineryId = row.machineryId;
      this.form.machineryTypeId = row.machineryTypeId;
      this.form.machineryCode = row.machineryCode;
      this.form.machineryName = row.machineryName;
      this.form.machineryBrand = row.machineryBrand;
    },
    //自动生成编码
    handleAutoGenChange(autoGenFlag){
      if(autoGenFlag){
        genCode('DV_REPAIR_CODE').then(response =>{
          this.form.repairCode = response;
        });
      }else{
        this.form.repairCode = null;
      }
    },
    /** 验收通过按钮 - 从待验收变为已完成 */
    confirm() {
      this.form.status = 'FINISHED';
      if (!this.form.finishDate) {
        this.form.finishDate = this.parseTime(new Date(), '{y}-{m}-{d}');
      }
      updateRepair(this.form).then(response => {
        this.$modal.msgSuccess("验收通过，工单已完成");
        this.open = false;
        this.getList();
      });
    },
    /** 驳回按钮 - 从待验收退回草稿 */
    reject() {
      this.form.status = 'PREPARE';
      updateRepair(this.form).then(response => {
        this.$modal.msgSuccess("已驳回，退回草稿");
        this.open = false;
        this.getList();
      });
    }
  }
};
</script>
