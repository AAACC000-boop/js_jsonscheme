<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '../stores/user';
import type { FormTemplate, ValidationError } from '../types';
import { formTemplateApi, formRecordApi } from '../services/api';
import DynamicForm from '../components/DynamicForm.vue';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const templateId = Number(route.params.id);
const template = ref<FormTemplate | null>(null);
const loading = ref(true);
const submitting = ref(false);
const serverErrors = ref<ValidationError[]>([]);

const loadTemplate = async () => {
  loading.value = true;
  try {
    const res = await formTemplateApi.findOne(templateId);
    template.value = res.data;
  } catch (e) {
    console.error('加载模板失败', e);
  } finally {
    loading.value = false;
  }
};

const handleSubmit = async (data: Record<string, any>) => {
  submitting.value = true;
  serverErrors.value = [];

  try {
    await formRecordApi.create({
      templateId,
      data,
      createdById: userStore.currentUser!.id,
    });
    router.push(`/templates/${templateId}/records`);
  } catch (e: any) {
    console.error('提交失败', e);
    if (e.response?.data?.errors && Array.isArray(e.response.data.errors)) {
      serverErrors.value = e.response.data.errors;
    } else if (e.response?.data?.message) {
      serverErrors.value = [{ field: 'general', message: e.response.data.message }];
    } else {
      serverErrors.value = [{ field: 'general', message: '提交失败，请重试' }];
    }
  } finally {
    submitting.value = false;
  }
};

const handleValidationError = (errors: ValidationError[]) => {
  console.log('前端验证错误:', errors);
};

onMounted(() => {
  loadTemplate();
});
</script>

<template>
  <div class="form-fill-view">
    <div class="page-header">
      <button @click="router.back()" class="btn btn-secondary">
        ← 返回
      </button>
      <h2>{{ template?.name || '填写表单' }}</h2>
    </div>

    <div v-if="loading" class="loading">加载中...</div>

    <div v-else-if="template" class="form-container">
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
        @submit="handleSubmit"
        @validation-error="handleValidationError"
      />
    </div>
  </div>
</template>

<style scoped>
.form-fill-view {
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
}

.error-alert {
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 4px;
  padding: 16px;
  margin-bottom: 24px;
  color: #ff4d4f;
}

.error-alert h4 {
  margin: 0 0 8px 0;
}

.error-alert ul {
  margin: 0;
  padding-left: 20px;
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
