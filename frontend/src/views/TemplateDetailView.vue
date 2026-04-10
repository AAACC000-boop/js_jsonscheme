<template>
  <div class="template-detail-view">
    <el-page-header @back="$router.back()" title="返回" />

    <el-card v-loading="loading" shadow="never" class="detail-card">
      <template #header>
        <div class="card-header">
          <h2>{{ template?.name }}</h2>
          <div class="header-actions">
            <el-button type="primary" @click="fillForm">
              <el-icon><EditPen /></el-icon>
              填写表单
            </el-button>
            <el-button @click="editTemplate">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="template" class="template-info">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="ID">{{ template.id }}</el-descriptions-item>
          <el-descriptions-item label="版本">v{{ template.schemaVersion }}</el-descriptions-item>
          <el-descriptions-item label="创建者">{{ template.creatorName }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(template.createdAt) }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ formatDate(template.updatedAt) }}</el-descriptions-item>
          <el-descriptions-item label="字段数">{{ template.schema.fields.length }}</el-descriptions-item>
          <el-descriptions-item label="描述" :span="2">
            {{ template.description || '无' }}
          </el-descriptions-item>
        </el-descriptions>

        <h3 class="section-title">字段列表</h3>
        <el-table :data="template.schema.fields" border>
          <el-table-column type="index" label="#" width="50" />
          <el-table-column prop="key" label="字段标识" width="150" />
          <el-table-column prop="label" label="字段标签" width="150" />
          <el-table-column prop="type" label="类型" width="120">
            <template #default="{ row }">
              <el-tag>{{ getFieldTypeLabel(row.type) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="required" label="必填" width="80">
            <template #default="{ row }">
              <el-tag v-if="row.required" type="danger">是</el-tag>
              <el-tag v-else type="info">否</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="defaultValue" label="默认值" width="120">
            <template #default="{ row }">
              {{ formatDefaultValue(row.defaultValue) }}
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" show-overflow-tooltip />
        </el-table>

        <h3 class="section-title">表单预览</h3>
        <DynamicForm :schema="template.schema" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { EditPen, Edit } from '@element-plus/icons-vue';
import { getTemplateDetail } from '@/api';
import { DynamicForm } from '@/components';
import type { TemplateDetailResponse, FieldType } from '@/types';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const template = ref<TemplateDetailResponse | null>(null);

const fieldTypeMap: Record<FieldType, string> = {
  string: '文本',
  number: '数字',
  boolean: '布尔值',
  select: '下拉选择',
  textarea: '多行文本',
  array: '数组',
};

async function loadData(): Promise<void> {
  const id = parseInt(route.params.id as string, 10);
  if (isNaN(id)) return;

  loading.value = true;
  try {
    template.value = await getTemplateDetail(id);
  } finally {
    loading.value = false;
  }
}

function formatDate(date: string): string {
  return new Date(date).toLocaleString('zh-CN');
}

function getFieldTypeLabel(type: FieldType): string {
  return fieldTypeMap[type] || type;
}

function formatDefaultValue(value: unknown): string {
  if (value === undefined || value === null) return '-';
  if (Array.isArray(value)) return value.join(', ');
  return String(value);
}

function fillForm(): void {
  if (template.value) {
    router.push(`/templates/${template.value.id}/fill`);
  }
}

function editTemplate(): void {
  if (template.value) {
    router.push(`/templates/${template.value.id}/edit`);
  }
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.template-detail-view {
  max-width: 1000px;
  margin: 0 auto;
}

.detail-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.template-info {
  margin-top: 20px;
}

.section-title {
  margin: 30px 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
  font-size: 18px;
  color: #303133;
}
</style>
