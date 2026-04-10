<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import type { FormRecord } from '../types';
import { formRecordApi } from '../services/api';
import DynamicForm from '../components/DynamicForm.vue';

const router = useRouter();
const route = useRoute();
const recordId = Number(route.params.id);

const record = ref<FormRecord | null>(null);
const loading = ref(true);

const loadRecord = async () => {
  loading.value = true;
  try {
    const res = await formRecordApi.findOne(recordId);
    record.value = res.data;
  } catch (e) {
    console.error('加载记录失败', e);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadRecord();
});
</script>

<template>
  <div class="record-detail-view">
    <div class="page-header">
      <button @click="router.back()" class="btn btn-secondary">
        ← 返回
      </button>
      <h2>记录详情 #{{ recordId }}</h2>
      <button
        v-if="record"
        @click="router.push(`/records/${recordId}/edit`)"
        class="btn btn-primary"
      >
        编辑
      </button>
    </div>

    <div v-if="loading" class="loading">加载中...</div>

    <div v-else-if="record" class="detail-container">
      <div
        v-if="record.compatibility && record.compatibility.warnings.length > 0"
        class="compatibility-warning"
        :class="{ 'has-error': !record.compatibility!.compatible }"
      >
        <h4>
          {{ record.compatibility.compatible ? '⚠️ Schema 变更提示' : '❌ Schema 不兼容警告' }}
        </h4>
        <ul>
          <li v-for="(warning, idx) in record.compatibility.warnings" :key="idx">
            {{ warning }}
          </li>
        </ul>
        <p v-if="!record.compatibility.compatible" class="compatibility-note">
          此记录使用的表单Schema与当前模板Schema存在不兼容的变更。编辑时会使用当前模板Schema。
        </p>
      </div>

      <div class="record-meta">
        <p>
          <strong>提交时间：</strong>
          {{ new Date(record.createdAt).toLocaleString() }}
        </p>
        <p>
          <strong>更新时间：</strong>
          {{ new Date(record.updatedAt).toLocaleString() }}
        </p>
      </div>

      <div class="form-section">
        <h3>表单数据（使用记录创建时的Schema渲染）</h3>
        <DynamicForm
          :schema="record.schemaSnapshot"
          :initial-data="record.data"
          :readonly="true"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.record-detail-view {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.page-header h2 {
  margin: 0;
  color: #333;
  flex: 1;
}

.loading {
  background: white;
  padding: 60px;
  border-radius: 8px;
  text-align: center;
  color: #999;
}

.detail-container {
  background: white;
  padding: 32px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.compatibility-warning {
  padding: 16px;
  border-radius: 4px;
  background: #fffbe6;
  border: 1px solid #ffe58f;
  color: #fa8c16;
}

.compatibility-warning.has-error {
  background: #fff2f0;
  border: 1px solid #ffccc7;
  color: #ff4d4f;
}

.compatibility-warning h4 {
  margin: 0 0 8px 0;
}

.compatibility-warning ul {
  margin: 8px 0;
  padding-left: 20px;
}

.compatibility-note {
  margin: 8px 0 0 0;
  font-size: 12px;
  opacity: 0.8;
}

.record-meta {
  padding: 16px;
  background: #fafafa;
  border-radius: 4px;
  display: flex;
  gap: 24px;
  color: #666;
  font-size: 14px;
}

.record-meta p {
  margin: 0;
}

.form-section h3 {
  margin: 0 0 16px 0;
  color: #333;
  font-size: 16px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}

.btn-primary {
  background: #1890ff;
  color: white;
}

.btn-secondary {
  background: #f0f0f0;
  color: #333;
}
</style>
