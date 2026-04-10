<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '../stores/user';
import type { FormSchemaEditor, ValidationError } from '../types';
import { formTemplateApi } from '../services/api';
import SchemaEditor from '../components/SchemaEditor.vue';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const isEdit = computed(() => !!route.params.id);
const templateId = computed(() => Number(route.params.id));

const schema = ref<FormSchemaEditor>({
  name: '',
  description: '',
  fields: [],
});

const loading = ref(false);
const saving = ref(false);
const serverErrors = ref<ValidationError[]>([]);

const loadTemplate = async () => {
  if (!isEdit.value) return;

  loading.value = true;
  try {
    const res = await formTemplateApi.findOne(templateId.value);
    schema.value = {
      name: res.data.name,
      description: res.data.description,
      fields: res.data.schema.fields,
    };
  } catch (e) {
    console.error('加载模板失败', e);
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  serverErrors.value = [];

  if (!schema.value.name) {
    serverErrors.value = [{ field: 'name', message: '请输入表单名称' }];
    return;
  }

  if (schema.value.fields.length === 0) {
    serverErrors.value = [{ field: 'fields', message: '请至少添加一个字段' }];
    return;
  }

  saving.value = true;
  try {
    const data = {
      name: schema.value.name,
      description: schema.value.description,
      schema: { fields: schema.value.fields },
      createdById: userStore.currentUser!.id,
    };

    if (isEdit.value) {
      await formTemplateApi.update(templateId.value, data);
    } else {
      await formTemplateApi.create(data);
    }

    router.push('/templates');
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
    saving.value = false;
  }
};

onMounted(() => {
  loadTemplate();
});
</script>

<template>
  <div class="template-edit-view">
    <div class="page-header">
      <button @click="router.back()" class="btn btn-secondary">
        ← 返回
      </button>
      <h2>{{ isEdit ? '编辑模板' : '创建模板' }}</h2>
      <button @click="handleSave" class="btn btn-primary" :disabled="saving">
        {{ saving ? '保存中...' : '保存' }}
      </button>
    </div>

    <div v-if="serverErrors.length" class="error-alert">
      <h4>保存失败，请检查以下问题：</h4>
      <ul>
        <li v-for="(error, index) in serverErrors" :key="index">
          <strong>{{ error.field }}:</strong> {{ error.message }}
        </li>
      </ul>
    </div>

    <div v-if="loading" class="loading">加载中...</div>

    <SchemaEditor v-else v-model="schema" />
  </div>
</template>

<style scoped>
.template-edit-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.error-alert {
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 8px;
  padding: 16px 20px;
  color: #ff4d4f;
}

.error-alert h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
}

.error-alert ul {
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.error-alert li {
  font-size: 13px;
  line-height: 1.5;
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

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
