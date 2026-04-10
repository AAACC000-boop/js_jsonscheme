<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import type { FormTemplate } from '../types';
import { formTemplateApi } from '../services/api';

const router = useRouter();
const templates = ref<FormTemplate[]>([]);
const loading = ref(true);

const loadTemplates = async () => {
  loading.value = true;
  try {
    const res = await formTemplateApi.findAll();
    templates.value = res.data;
  } catch (e) {
    console.error('加载模板失败', e);
  } finally {
    loading.value = false;
  }
};

const deleteTemplate = async (id: number, event: Event) => {
  event.stopPropagation();
  if (!confirm('确定要删除这个模板吗？')) return;

  try {
    await formTemplateApi.remove(id);
    loadTemplates();
  } catch (e) {
    console.error('删除失败', e);
  }
};

onMounted(() => {
  loadTemplates();
});
</script>

<template>
  <div class="template-list-view">
    <div class="page-header">
      <h2>表单模板</h2>
      <button @click="router.push('/templates/new')" class="btn btn-primary">
        + 创建新模板
      </button>
    </div>

    <div v-if="loading" class="loading">加载中...</div>

    <div v-else-if="templates.length === 0" class="empty-state">
      <p>暂无表单模板</p>
      <button @click="router.push('/templates/new')" class="btn btn-primary">
        创建第一个模板
      </button>
    </div>

    <div v-else class="templates-grid">
      <div
        v-for="template in templates"
        :key="template.id"
        class="template-card"
      >
        <div class="card-body" @click="router.push(`/templates/${template.id}/records`)">
          <h3 class="template-name">{{ template.name }}</h3>
          <p v-if="template.description" class="template-desc">
            {{ template.description }}
          </p>
          <div class="template-stats">
            <span>{{ template.schema.fields.length }} 个字段</span>
            <span>版本 v{{ template.version }}</span>
          </div>
        </div>
        <div class="card-actions">
          <button
            @click="router.push(`/templates/${template.id}/fill`)"
            class="btn btn-primary btn-sm"
          >
            填写
          </button>
          <button
            @click="router.push(`/templates/${template.id}/edit`)"
            class="btn btn-secondary btn-sm"
          >
            编辑
          </button>
          <button
            @click="(e) => deleteTemplate(template.id, e)"
            class="btn btn-danger btn-sm"
          >
            删除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.template-list-view {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.loading,
.empty-state {
  background: white;
  padding: 60px;
  border-radius: 8px;
  text-align: center;
  color: #999;
}

.empty-state p {
  margin-bottom: 16px;
}

.templates-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.template-card {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: transform 0.2s, box-shadow 0.2s;
}

.template-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.card-body {
  padding: 20px;
  cursor: pointer;
}

.template-name {
  margin: 0 0 8px 0;
  color: #333;
  font-size: 16px;
}

.template-desc {
  margin: 0 0 16px 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.template-stats {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #999;
}

.card-actions {
  padding: 12px 20px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  gap: 8px;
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

.btn-danger {
  background: #ff4d4f;
  color: white;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}
</style>
