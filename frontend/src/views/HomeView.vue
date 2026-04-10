<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import type { FormTemplate, FormRecord } from '../types';
import { formTemplateApi, formRecordApi } from '../services/api';

const router = useRouter();
const templates = ref<FormTemplate[]>([]);
const recentRecords = ref<FormRecord[]>([]);
const loading = ref(true);

const loadData = async () => {
  loading.value = true;
  try {
    const [templatesRes, recordsRes] = await Promise.all([
      formTemplateApi.findAll(),
      formRecordApi.findAll(),
    ]);
    templates.value = templatesRes.data.slice(0, 5);
    recentRecords.value = recordsRes.data.slice(0, 5);
  } catch (e) {
    console.error('加载数据失败', e);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="home-view">
    <div class="welcome-section">
      <h2>欢迎使用 JSON Schema 表单构建器</h2>
      <p>创建动态表单模板，根据 Schema 自动渲染和验证表单</p>
    </div>

    <div class="stats-cards">
      <div class="stat-card">
        <div class="stat-value">{{ templates.length }}</div>
        <div class="stat-label">表单模板</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ recentRecords.length }}</div>
        <div class="stat-label">提交记录</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">6</div>
        <div class="stat-label">支持字段类型</div>
      </div>
    </div>

    <div class="content-grid">
      <div class="content-card">
        <div class="card-header">
          <h3>最近模板</h3>
          <button @click="router.push('/templates/new')" class="btn btn-primary btn-sm">
            + 创建模板
          </button>
        </div>
        <div v-if="loading" class="loading">加载中...</div>
        <div v-else-if="templates.length === 0" class="empty-state">
          暂无模板，快去创建一个吧！
        </div>
        <div v-else class="template-list">
          <div
            v-for="template in templates"
            :key="template.id"
            class="template-item"
            @click="router.push(`/templates/${template.id}/records`)"
          >
            <div class="template-name">{{ template.name }}</div>
            <div class="template-meta">
              <span>{{ template.schema.fields.length }} 个字段</span>
              <span>v{{ template.version }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="content-card">
        <div class="card-header">
          <h3>最近提交</h3>
        </div>
        <div v-if="loading" class="loading">加载中...</div>
        <div v-else-if="recentRecords.length === 0" class="empty-state">
          暂无提交记录
        </div>
        <div v-else class="record-list">
          <div
            v-for="record in recentRecords"
            :key="record.id"
            class="record-item"
            @click="router.push(`/records/${record.id}`)"
          >
            <div class="record-id">记录 #{{ record.id }}</div>
            <div class="record-time">
              {{ new Date(record.createdAt).toLocaleString() }}
            </div>
            <div
              v-if="record.compatibility && !record.compatibility.compatible"
              class="record-warning"
            >
              ⚠️ Schema 不兼容
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-view {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.welcome-section {
  text-align: center;
  padding: 32px;
}

.welcome-section h2 {
  color: #333;
  margin-bottom: 8px;
}

.welcome-section p {
  color: #666;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #1890ff;
}

.stat-label {
  color: #666;
  margin-top: 4px;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.content-card {
  background: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-header h3 {
  margin: 0;
  color: #333;
}

.loading,
.empty-state {
  padding: 40px;
  text-align: center;
  color: #999;
}

.template-list,
.record-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.template-item,
.record-item {
  padding: 16px;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.template-item:hover,
.record-item:hover {
  border-color: #1890ff;
  background: #f0f7ff;
}

.template-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.template-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #999;
}

.record-id {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.record-time {
  font-size: 12px;
  color: #999;
}

.record-warning {
  margin-top: 8px;
  font-size: 12px;
  color: #fa8c16;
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

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}
</style>
