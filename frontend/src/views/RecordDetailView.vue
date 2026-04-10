<template>
  <div class="record-detail-view">
    <el-page-header @back="$router.back()" title="返回" />

    <el-card v-loading="loading" shadow="never" class="detail-card">
      <template #header>
        <div class="card-header">
          <h2>记录详情 #{{ record?.id }}</h2>
          <div class="header-actions">
            <el-button type="primary" @click="editRecord">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button @click="viewTemplate">
              查看模板
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="record" class="record-info">
        <!-- 兼容性警告 -->
        <el-alert
          v-if="record.compatibilityWarnings && record.compatibilityWarnings.length > 0"
          :title="'兼容性警告'"
          type="warning"
          :description="record.compatibilityWarnings.join('; ')"
          show-icon
          :closable="false"
          style="margin-bottom: 20px"
        />

        <el-descriptions :column="2" border>
          <el-descriptions-item label="ID">{{ record.id }}</el-descriptions-item>
          <el-descriptions-item label="表单模板">
            <el-link type="primary" @click="viewTemplate">{{ record.templateName }}</el-link>
          </el-descriptions-item>
          <el-descriptions-item label="Schema版本">v{{ record.schemaVersion }}</el-descriptions-item>
          <el-descriptions-item label="提交者">{{ record.submitterName }}</el-descriptions-item>
          <el-descriptions-item label="提交时间">{{ formatDate(record.createdAt) }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ formatDate(record.updatedAt) }}</el-descriptions-item>
        </el-descriptions>

        <h3 class="section-title">表单数据</h3>
        <DynamicForm
          :schema="displaySchema"
          v-model="record.data"
          :disabled="true"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Edit } from '@element-plus/icons-vue';
import { getRecordDetail } from '@/api';
import { DynamicForm } from '@/components';
import type { RecordDetailResponse, FormSchema } from '@/types';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const record = ref<RecordDetailResponse | null>(null);

// 用于显示的Schema（优先使用快照，否则使用当前Schema）
const displaySchema = computed<FormSchema>(() => {
  if (!record.value) return { version: 1, fields: [] };
  
  // 如果有Schema快照，使用快照
  if (record.value.schemaSnapshot) {
    return record.value.schemaSnapshot as unknown as FormSchema;
  }
  
  // 否则返回空Schema（实际应该从模板获取）
  return { version: 1, fields: [] };
});

async function loadData(): Promise<void> {
  const id = parseInt(route.params.id as string, 10);
  if (isNaN(id)) return;

  loading.value = true;
  try {
    // 使用useCurrentSchema=true来获取兼容性警告
    record.value = await getRecordDetail(id, true);
  } finally {
    loading.value = false;
  }
}

function formatDate(date: string): string {
  return new Date(date).toLocaleString('zh-CN');
}

function editRecord(): void {
  if (record.value) {
    router.push(`/records/${record.value.id}/edit`);
  }
}

function viewTemplate(): void {
  if (record.value) {
    router.push(`/templates/${record.value.templateId}`);
  }
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.record-detail-view {
  max-width: 800px;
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

.record-info {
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
