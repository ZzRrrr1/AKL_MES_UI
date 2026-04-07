<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" >

      <el-form-item label="计划名称" prop="planName">
        <el-input
          v-model="queryParams.planName"
          placeholder="请输入计划名称"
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
      <el-form-item label="保养人" prop="nickName">
        <el-input
          v-model="queryParams.nickName"
          placeholder="请输入名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="保养时间" prop="maintenTime">
        <el-date-picker clearable
          v-model="queryParams.maintenTime"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择保养时间">
        </el-date-picker>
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
          v-hasPermi="['mes:dv:maintenrecord:add']"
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
          v-hasPermi="['mes:dv:maintenrecord:edit']"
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
          v-hasPermi="['mes:dv:maintenrecord:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="el-icon-upload2"
          size="mini"
          @click="handleImport"
        >导入</el-button>
      </el-col>
<el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="maintenrecordList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="流水号" align="center" prop="recordId" />
      <el-table-column label="设备编码" align="center" prop="machineryCode" >
        <template slot-scope="scope">
          <el-button
            type="text"
            @click="handleView(scope.row)"
            v-hasPermi="['mes:dv:maintenrecord:query']"
          >{{scope.row.machineryCode}}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="设备全称" align="center" prop="machineryName" />
      <el-table-column label="设备型号" align="center" prop="machinerySpec" />
      <el-table-column label="计划名称" align="center" prop="planName" />
      <el-table-column label="计划时间" align="center" prop="maintenTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.maintenTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="保养人" align="center" prop="nickName" />
      <el-table-column label="完成说明" align="center" prop="completeDesc" />
      <el-table-column label="状态" align="center" prop="status" >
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
            v-if="scope.row.status === 'PREPARE'"
            v-hasPermi="['mes:dv:maintenrecord:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-if="scope.row.status === 'PREPARE'"
            v-hasPermi="['mes:dv:maintenrecord:remove']"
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

    <!-- 添加或修改设备保养记录对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="960px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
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
            <el-form-item label="设备编码" prop="machineryCode">
              <el-input v-model="form.machineryCode" placeholder="请选择设备" >
                <el-button slot="append" @click="handleSelectMachinery" icon="el-icon-search"></el-button>
              </el-input>
            </el-form-item>
            <MachinerySelectSingle ref="machinerySelect" @onSelected="onMachineryAdd"></MachinerySelectSingle>
          </el-col>
          <el-col :span="8">
            <el-form-item label="设备名称" prop="machineryName">
              <el-input v-model="form.machineryName" readonly="readonly" placeholder="请选择设备" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="规格型号" prop="machinerySpec">
              <el-input v-model="form.machinerySpec" readonly="readonly" placeholder="请选择设备" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="保养计划" prop="planName">
              <el-input v-model="form.planName" placeholder="请选择设备保养计划" >
                <el-button slot="append" @click="handleSelectPlan" icon="el-icon-search"></el-button>
              </el-input>
            </el-form-item>
            <CheckplanSelect ref="checkplanSelect" planType="MAINTEN" @onSelected="onPlanAdd"></CheckplanSelect>
          </el-col>
          <el-col :span="8">
            <el-form-item label="保养人" prop="nickName">
              <el-input v-model="form.nickName" placeholder="请选择保养人" >
                <el-button slot="append" @click="handleUserSelect" icon="el-icon-search"></el-button>
              </el-input>
            </el-form-item>
            <UserSingleSelect ref="userSelect" @onSelected="onUserSelected"></UserSingleSelect>
          </el-col>
          <el-col :span="8">
            <el-form-item label="保养时间" prop="maintenTime">
              <el-date-picker clearable
                v-model="form.maintenTime"
                type="datetime"
                value-format="yyyy-MM-dd HH:mm:ss"
                placeholder="请选择保养时间">
              </el-date-picker>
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
        <el-row>
          <el-col :span="24">
            <el-form-item label="完成说明" prop="completeDesc">
              <el-input v-model="form.completeDesc" type="textarea" placeholder="请输入完成说明" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-divider v-if="form.recordId !=null" content-position="center">保养项目</el-divider>
      <el-card shadow="always" v-if="form.recordId !=null" class="box-card">
        <MaintenRecordLine ref="maintenRecordLine" :optType="optType" :recordId="form.recordId" :planId="form.planId"></MaintenRecordLine>
      </el-card>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="cancel" v-if="optType =='view' || form.status !='PREPARE' ">返 回</el-button>
        <el-button type="primary" @click="submitForm" v-if="optType !=='view' && form.status =='PREPARE' " >保 存</el-button>
        <el-button type="success" @click="handleFinish" v-if="optType === 'edit' && form.status === 'PREPARE'" v-hasPermi="['mes:dv:maintenrecord:edit']" >提 交</el-button>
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

    <!-- 导入对话框 -->
    <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload
        ref="upload"
        :limit="1"
        accept=".xlsx, .xls"
        :headers="upload.headers"
        :action="upload.url"
        :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress"
        :on-success="handleFileSuccess"
        :auto-upload="false"
        drag
      >
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <span>仅允许导入xls、xlsx格式文件。</span>
          <el-link type="primary" :underline="false" style="font-size:12px;vertical-align: baseline;" @click="importTemplate">下载模板</el-link>
        </div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitFileForm">确 定</el-button>
        <el-button @click="upload.open = false">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listMaintenrecord, getMaintenrecord, delMaintenrecord, addMaintenrecord, updateMaintenrecord } from "@/api/mes/dv/maintenrecord";
import { getMachineryByCode } from "@/api/mes/dv/machinery";
import MachinerySelectSingle from "@/components/machinerySelect/single.vue";
import CheckplanSelect from "@/components/dvplanSelect/index.vue";
import UserSingleSelect from "@/components/userSelect/single.vue"
import MaintenRecordLine from "./line.vue"
import QRCodeScanner from "@/components/QRCodeScanner/index.vue"
import { getToken } from "@/utils/auth";
export default {
  name: "Maintenrecord",
  dicts: ['mes_order_status'],
  components: {MachinerySelectSingle, CheckplanSelect, UserSingleSelect, MaintenRecordLine,QRCodeScanner},
  data() {
    return {
      showScanner: false, // 控制扫描组件显示/隐藏
      scanResult: '', // 扫描结果
      videoListIndex: 0, // 摄像头索引
      scannerOpen: false,
      optType: null,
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
      // 设备保养记录表格数据
      maintenrecordList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        planId: null,        planCode: null,        planName: null,        planType: null,        machineryId: null,        machineryCode: null,        machineryName: null,        machineryBrand: null,        machinerySpec: null,        maintenTime: null,        userId: null,        userName: null,        nickName: null,        status: null,      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        machineryId: [
          { required: true, message: "设备ID不能为空", trigger: "blur" }
        ],        machineryCode: [
          { required: true, message: "设备编码不能为空", trigger: "blur" }
        ],        machineryName: [
          { required: true, message: "设备名称不能为空", trigger: "blur" }
        ],        maintenTime: [
          { required: true, message: "保养时间不能为空", trigger: "blur" }
        ],      },
      // 导入参数
      upload: {
        open: false,
        title: "",
        isUploading: false,
        headers: { Authorization: "Bearer " + getToken() },
        url: process.env.VUE_APP_BASE_API + "/mes/dv/maintenrecord/importData"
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
          this.form.machineryCode = response.data.machineryCode;
          this.form.machineryName = response.data.machineryName;
          this.form.machineryBrand = response.data.machineryBrand;
          this.form.machinerySpec = response.data.machinerySpec;
        }
      });
    },
    closeScanner(){
      this.showScanner = false
      this.scannerOpen = false
    },
    /** 查询设备保养记录列表 */
    getList() {
      this.loading = true;
      listMaintenrecord(this.queryParams).then(response => {
        this.maintenrecordList = response.rows;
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
      recordId: null,        planId: null,        planCode: null,        planName: null,        planType: null,        machineryId: null,        machineryCode: null,        machineryName: null,        machineryBrand: null,        machinerySpec: null,        maintenTime: this.formatDate(new Date(),"yyyy-MM-dd HH:mm:ss"),        userId: null,        userName: null,        nickName: null,        deptName: null,        status: "PREPARE",        remark: null,        completeDesc: null,        attr1: null,        attr2: null,        attr3: null,        attr4: null,        createBy: null,        createTime: null,        updateBy: null,        updateTime: null      };
      this.form.userId= this.$store.state.user.id;
      this.form.nickName= this.$store.state.user.nick;
      this.form.userName= this.$store.state.user.name;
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
      this.ids = selection.map(item => item.recordId)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加设备保养记录";
      this.optType = "add";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const recordId = row.recordId || this.ids
      getMaintenrecord(recordId).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改设备保养记录";
        this.optType = "edit";
      });
    },
    handleView(row) {
      this.reset();
      const recordId = row.recordId || this.ids
      getMaintenrecord(recordId).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "查看设备保养记录";
        this.optType = "view";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.recordId != null) {
            updateMaintenrecord(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addMaintenrecord(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    handleFinish(){
      if(this.form.recordId != null && this.form.status =='PREPARE'){
        this.form.status='FINISHED';
        updateMaintenrecord(this.form).then(response => {
                this.$modal.msgSuccess("已提交");
                this.open = false;
                this.getList();
        },err =>{
          this.form.status='PREPARE';
        });
      }
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const recordIds = row.recordId || this.ids;
      this.$modal.confirm('是否确认删除设备保养记录编号为"' + recordIds + '"的数据项？').then(function() {
        return delMaintenrecord(recordIds);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },

    handleSelectMachinery(){
      this.$refs.machinerySelect.showFlag = true;
    },

    //设备资源选择回调
    onMachineryAdd(obj){
      if(obj !=null && obj != undefined){
        this.form.machineryId = obj.machineryId;
        this.form.machineryCode = obj.machineryCode;
        this.form.machineryName = obj.machineryName;
        this.form.machineryBrand = obj.machineryBrand;
        this.form.machinerySpec = obj.machinerySpec;
      }
    },

    handleSelectPlan(){
      this.$refs.checkplanSelect.showFlag = true;
    },

    onPlanAdd(obj){
      if(obj !=null && obj != undefined){
        this.form.planId = obj.planId;
        this.form.planCode = obj.planCode;
        this.form.planName = obj.planName;
        this.form.planType = obj.planType;
      }
    },

    //点击人员选择按钮
    handleUserSelect(){
      this.$refs.userSelect.showFlag = true;
    },
    //人员选择返回
    onUserSelected(row){
      this.form.userId = row.userId;
      this.form.nickName = row.nickName;
      this.form.userName = row.userName;
    },
    //导出
    handleExport() {
      this.download('mes/dv/maintenrecord/export', {
        ...this.queryParams
      }, `maintenrecord_${new Date().getTime()}.xlsx`)
    },

    //导入
    handleImport() {
      this.upload.title = "设备保养记录导入";
      this.upload.open = true;
    },

    // 下载模板
    importTemplate() {
      this.download('mes/dv/maintenrecord/importTemplate', {
      }, `maintenrecord_template_${new Date().getTime()}.xlsx`)
    },

    // 文件上传中处理
    handleFileUploadProgress(event, file, fileList) {
      this.upload.isUploading = true;
    },

    // 文件上传成功处理
    handleFileSuccess(response, file, fileList) {
      this.upload.open = false;
      this.upload.isUploading = false;
      this.$refs.upload.clearFiles();
      this.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", "导入结果", { dangerouslyUseHTMLString: true });
      this.getList();
    },

    // 提交上传文件
    submitFileForm() {
      this.$refs.upload.submit();
    },

  }
};
</script>
