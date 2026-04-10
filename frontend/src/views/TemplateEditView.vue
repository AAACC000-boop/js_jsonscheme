<template>
  <div class="template-edit-view">
    <el-page-header @back="$router.back()" title="返回" />

    <el-card shadow="never" class="edit-card">
      <template #header>
        <div class="card-header">
          <h2>{{ isEdit ? '编辑模板' : '创建模板' }}</h2>
        </div>
      </template>

      <el-form :model="form" label-position="top" class="template-form">
        <el-form-item label="模板名称" required>
          <el-input v-model="form.name" placeholder="请输入模板名称" />
        </el-form-item>

        <el-form-item label="模板描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入模板描述"
          />
        </el-form-item>

        <el-divider />

        <SchemaEditor
          v-model="form.schema"
          @save="handleSave"
          @cancel="$router.back()"
        />
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { SchemaEditor } from '@/components';
import { createTemplate, updateTemplate, getTemplateDetail } from '@/api';
import type { FormSchema } from '@/types';

const route = useRoute();
const router = useRouter();
const isEdit = ref(false);
const templateId = ref<number | null>(null);
const loading = ref(false);

const form = ref({
  name: '',
  description: '',
  schema: {
    version: 1,
    fields: [],
  } as FormSchema,
});

async function loadTemplate(): Promise<void> {
  const id = parseInt(route.params.id as string, 10);
  if (isNaN(id)) return;

  loading.value = true;
  try {
    const template = await getTemplateDetail(id);
    templateId.value = template.id;
    form.value.name = template.name;
    form.value.description = template.description || '';
    form.value.schema = template.schema;
  } finally {
    loading.value = false;
  }
}

async function handleSave(schema: FormSchema): Promise<void> {
  if (!form.value.name.trim()) {
    ElMessage.error('请输入模板名称');
    return;
  }

  if (schema.fields.length === 0) {
    ElMessage.error('请至少添加一个字段');
    return;
  }

  loading.value = true;
  try {
    if (isEdit.value && templateId.value) {
      const res = await updateTemplate(templateId.value, {
        name: form.value.name,
        description: form.value.description,
        schema,
      });
      
      if (res.compatibilityWarnings && res.compatibilityWarnings.length > 0) {
        ElMessage.warning('模板已更新，但存在兼容性问题：' + res.compatibilityWarnings.join('; '));
      } else {
        ElMessage.success('更新成功');
      }
    } else {
      await createTemplate({
        name: form.value.name,
        description: form.value.description,
        schema,
      });
      ElMessage.success('创建成功');
    }
    
    router.push('/templates');
  } catch (error) {
    console.error('保存失败:', error);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  const id = route.params.id;
  if (id && id !== 'new') {
    isEdit.value = true;
    loadTemplate();
  }
});
</script>

<style scoped>
.template-edit-view {
  max-width: 1000px;
  margin: 0 auto;
}

.edit-card {
  margin-top: 20px;
}

.card-header h2 {
  margin: 0;
}

.template-form {
  max-width: 800px;
}
</style>
