<template>
  <div class="record-edit-view">
    <el-page-header @back="$router.back()" title="返回" />

    <el-card v-loading="loading" shadow="never" class="edit-card">
      <template #header>
        <div class="card-header">
          <h2>编辑记录 #{{ record?.id }}</h2>
          <p class="template-name">表单模板: {{ record?.templateName }}</p>
        </div>
      </template>

      <div v-if="record">
        <!-- 兼容性警告 -->
        <el-alert
          v-if="compatibilityWarnings.length > 0"
          :title="'Schema已更新'"
          type="warning"
          :description="'当前模板Schema已更新，请按新Schema填写表单。' + compatibilityWarnings.join('; ')"
          show-icon
          :closable="false"
          style="margin-bottom: 20px"
        />

        <DynamicForm
          ref="formRef"
          :schema="currentSchema"
          v-model="formData"
        />

        <div class="form-actions">
          <el-button @click="$router.back()">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            保存
          </el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getRecordDetail, updateRecord, getTemplateDetail } from '@/api';
import { DynamicForm } from '@/components';
import type { RecordDetailResponse, FormData, FormSchema } from '@/types';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const submitting = ref(false);
const record = ref<RecordDetailResponse | null>(null);
const currentSchema = ref<FormSchema>({ version: 1, fields: [] });
const formData = ref<FormData>({});
const compatibilityWarnings = ref<string[]>([]);
const formRef = ref<InstanceType<typeof DynamicForm>>();

async function loadData(): Promise<void> {
  const id = parseInt(route.params.id as string, 10);
  if (isNaN(id)) return;

  loading.value = true;
  try {
    // 获取记录详情
    record.value = await getRecordDetail(id);
    
    if (record.value) {
      // 复制表单数据
      formData.value = { ...record.value.data };
      
      // 获取当前模板Schema
      const template = await getTemplateDetail(record.value.templateId);
      currentSchema.value = template.schema;
      
      // 检查版本差异
      if (template.schema.version !== record.value.schemaVersion) {
        compatibilityWarnings.value = [
          `Schema版本从 v${record.value.schemaVersion} 更新到 v${template.schema.version}`,
        ];
      }
    }
  } finally {
    loading.value = false;
  }
}

async function handleSubmit(): Promise<void> {
  if (!formRef.value || !record.value) return;

  const valid = await formRef.value.validate();
  if (!valid) {
    ElMessage.error('请检查表单填写是否正确');
    return;
  }

  submitting.value = true;
  try {
    await updateRecord(record.value.id, {
      data: formData.value,
    });
    ElMessage.success('保存成功');
    router.push('/records');
  } catch (error) {
    console.error('保存失败:', error);
  } finally {
    submitting.value = false;
  }
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.record-edit-view {
  max-width: 800px;
  margin: 0 auto;
}

.edit-card {
  margin-top: 20px;
}

.card-header h2 {
  margin: 0 0 8px 0;
}

.template-name {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}
</style>
