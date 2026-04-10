<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import type { FormRecord, FormTemplate } from '../types';
import { formRecordApi, formTemplateApi } from '../services/api';

const router = useRouter();
const route = useRoute();
const templateId = Number(route.params.id);

const template = ref<FormTemplate | null>(null);
const records = ref<FormRecord[]>([]);
const loading = ref(true);

const loadData = async () => {
  loading.value = true;
  try {
    const [templateRes, recordsRes] = await Promise.all([
      formTemplateApi.findOne(templateId),
      formRecordApi.findAll(templateId),
    ]);
    template.value = templateRes.data;
    records.value = recordsRes.data;
  } catch (e) {
    console.error('加载数据失败', e);
  } finally {
    loading.value = false;
  }
};

const deleteRecord = async (id: number, event: Event) => {
  event.stopPropagation();
  if (!window.confirm('确定要删除这条记录吗？')) return;

  try {
    await formRecordApi.remove(id);
    loadData();
  } catch (e) {
    console.error('删除失败', e);
  }
};

onMounted(() => {
  loadData();
});
</script>

<template>
  <div class="record-list-view">
    <div class="page-header">
      <button @click="router.push('/templates')" class="btn btn-secondary">
        ← 返回模板列表
      </button>
      <h2>{{ template?.name || '记录列表' }}</h2>
      <button
        @click="router.push(`/templates/${templateId}/fill`)"
        class="btn btn-primary"
      >
        + 填写表单
      </button>
    </div>

    <div v-if="loading" class="loading">加载中...</div>

    <div v-else-if="records.length === 0" class="empty-state">
      <p>暂无提交记录</p>
      <button
        @click="router.push(`/templates/${templateId}/fill`)"
        class="btn btn-primary"
      >
        填写第一条记录
      </button>
    </div>

    <div v-else class="records-table-container">
      <table class="records-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>提交时间</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="record in records"
            :key="record.id"
            @click="router.push(`/records/${record.id}`)"
            class="record-row"
          >
            <td>#{{ record.id }}</td>
            <td>{{ new Date(record.createdAt).toLocaleString() }}</td>
            <td>
              <span
                v-if="record.compatibility && !record.compatibility.compatible"
                class="status-warning"
              >
                ⚠️ Schema 不兼容
              </span>
              <span v-else class="status-normal"> 正常 </span>
            </td>
            <td @click.stop>
              <button
                @click="router.push(`/records/${record.id}`)"
                class="btn btn-link"
              >
                查看
              </button>
              <button
                @click="router.push(`/records/${record.id}/edit`)"
                class="btn btn-link"
              >
                编辑
              </button>
              <button
                @click="(e) => deleteRecord(record.id, e)"
                class="btn btn-link btn-danger"
              >
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.record-list-view {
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

.records-table-container {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.records-table {
  width: 100%;
  border-collapse: collapse;
}

.records-table th,
.records-table td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.records-table th {
  background: #fafafa;
  font-weight: 600;
  color: #333;
}

.record-row {
  cursor: pointer;
  transition: background 0.2s;
}

.record-row:hover {
  background: #fafafa;
}

.status-normal {
  padding: 4px 12px;
  background: #f6ffed;
  color: #52c41a;
  border-radius: 4px;
  font-size: 12px;
}

.status-warning {
  padding: 4px 12px;
  background: #fffbe6;
  color: #fa8c16;
  border-radius: 4px;
  font-size: 12px;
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

.btn-link {
  background: none;
  padding: 4px 8px;
  color: #1890ff;
}

.btn-danger {
  color: #ff4d4f;
}
</style>
