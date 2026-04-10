<template>
  <div class="form-fill-view">
    <el-page-header @back="$router.back()" title="返回" />

    <el-card v-loading="loading" shadow="never" class="fill-card">
      <template #header>
        <div class="card-header">
          <h2>{{ template?.name }}</h2>
          <p v-if="template?.description" class="description">
            {{ template.description }}
          </p>
        </div>
      </template>

      <div v-if="template">
        <DynamicForm
          ref="formRef"
          :schema="template.schema"
          v-model="formData"
        />

        <div class="form-actions">
          <el-button @click="$router.back()">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            提交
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
import { getTemplateDetail, createRecord } from '@/api';
import { DynamicForm } from '@/components';
import type { TemplateDetailResponse, FormData } from '@/types';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const submitting = ref(false);
const template = ref<TemplateDetailResponse | null>(null);
const formData = ref<FormData>({});
const formRef = ref<InstanceType<typeof DynamicForm>>();

async function loadTemplate(): Promise<void> {
  const id = parseInt(route.params.id as string, 10);
  if (isNaN(id)) return;

  loading.value = true;
  try {
    template.value = await getTemplateDetail(id);
  } finally {
    loading.value = false;
  }
}

async function handleSubmit(): Promise<void> {
  if (!formRef.value) return;

  const valid = await formRef.value.validate();
  if (!valid) {
    ElMessage.error('请检查表单填写是否正确');
    return;
  }

  if (!template.value) return;

  submitting.value = true;
  try {
    await createRecord(template.value.id, {
      data: formData.value,
    });
    ElMessage.success('提交成功');
    router.push('/records');
  } catch (error) {
    console.error('提交失败:', error);
  } finally {
    submitting.value = false;
  }
}

onMounted(() => {
  loadTemplate();
});
</script>

<style scoped>
.form-fill-view {
  max-width: 800px;
  margin: 0 auto;
}

.fill-card {
  margin-top: 20px;
}

.card-header h2 {
  margin: 0 0 8px 0;
}

.description {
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
