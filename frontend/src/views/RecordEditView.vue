<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import type { FormTemplate, FormRecord, ValidationError } from '../types';
import { formRecordApi, formTemplateApi } from '../services/api';
import DynamicForm from '../components/DynamicForm.vue';

const router = useRouter();
const route = useRoute();
const recordId = Number(route.params.id);

const record = ref<FormRecord | null>(null);
const template = ref<FormTemplate | null>(null);
const loading = ref(true);
const submitting = ref(false);
const serverErrors = ref<ValidationError[]>([]);

const loadData = async () => {
  loading.value = true;
  try {
    const recordRes = await formRecordApi.findOne(recordId);
    record.value = recordRes.data;

    const templateRes = await formTemplateApi.findOne(recordRes.data.templateId);
    template.value = templateRes.data;
  } catch (e) {
    console.error('加载数据失败', e);
  } finally {
    loading.value = false;
  }
};

const handleSubmit = async (data: Record<string, any>) => {
  submitting.value = true;
  serverErrors.value = [];

  try {
    await formRecordApi.update(recordId, { data });
    router.push(`/records/${recordId}`);
  } catch (e: any) {
    console.error('保存失败', e);
    if (e.response?.data?.errors && Array.isArray(e.response.data.errors)) {
      serverErrors.value = e.response.data.errors;
    } else if (e.response?.data?.message) {
      serverErrors.value = [{ field: 'general', message: e.response.data.message }];
    } else {
      serverErrors.value = [{ field: 'general', message: '保存失败，请重试' }];
    }
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="record-edit-view">
    <div class="page-header">
      <button @click="router.back()" class="btn btn-secondary">
        ← 返回
      </button>
      <h2>编辑记录 #{{ recordId }}</h2>
    </div>

    <div v-if="loading" class="loading">加载中...</div>

    <div v-else-if="record && template" class="form-container">
      <div
        v-if="record.compatibility && !record.compatibility.compatible"
        class="compatibility-warning"
      >
        <h4>❌ Schema 不兼容</h4>
        <p>当前表单Schema已变更，编辑将使用最新Schema重新验证数据。</p>
        <ul>
          <li
            v-for="(warning, idx) in record.compatibility.warnings"
            :key="idx"
          >
            {{ warning }}
          </li>
        </ul>
      </div>

      <div v-if="serverErrors.length" class="error-alert">
        <h4>数据验证失败：</h4>
        <ul>
          <li v-for="error in serverErrors" :key="error.field">
            {{ error.message }}
          </li>
        </ul>
      </div>

      <DynamicForm
        :schema="template.schema"
        :initial-data="record.data"
        @submit="handleSubmit"
      />

      <div class="form-note">
        <p>
          <strong>注意：</strong>
          此表单使用当前最新的Schema渲染并验证。原始数据创建时的Schema可能不同。
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.record-edit-view {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.loading {
  background: white;
  padding: 60px;
  border-radius: 8px;
  text-align: center;
  color: #999;
}

.form-container {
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
  background: #fff2f0;
  border: 1px solid #ffccc7;
  color: #ff4d4f;
}

.compatibility-warning h4 {
  margin: 0 0 8px 0;
}

.compatibility-warning p {
  margin: 0 0 8px 0;
}

.compatibility-warning ul {
  margin: 0;
  padding-left: 20px;
}

.error-alert {
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 4px;
  padding: 16px;
  color: #ff4d4f;
}

.error-alert h4 {
  margin: 0 0 8px 0;
}

.error-alert ul {
  margin: 0;
  padding-left: 20px;
}

.form-note {
  padding: 16px;
  background: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: 4px;
  color: #1890ff;
  font-size: 13px;
}

.form-note p {
  margin: 0;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}

.btn-secondary {
  background: #f0f0f0;
  color: #333;
}
</style>
