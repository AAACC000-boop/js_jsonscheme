<template>
  <div class="home-view">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card" @click="$router.push('/templates')">
          <div class="stat-content">
            <el-icon class="stat-icon" :size="48" color="#409EFF"><Document /></el-icon>
            <div class="stat-info">
              <div class="stat-value">{{ stats.templateCount }}</div>
              <div class="stat-label">表单模板</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card" @click="$router.push('/records')">
          <div class="stat-content">
            <el-icon class="stat-icon" :size="48" color="#67C23A"><List /></el-icon>
            <div class="stat-info">
              <div class="stat-value">{{ stats.recordCount }}</div>
              <div class="stat-label">表单记录</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" :size="48" color="#E6A23C"><User /></el-icon>
            <div class="stat-info">
              <div class="stat-value">{{ userStore.username }}</div>
              <div class="stat-label">当前用户</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="quick-actions" shadow="never">
      <template #header>
        <div class="card-header">
          <span>快速操作</span>
        </div>
      </template>
      <div class="actions">
        <el-button type="primary" size="large" @click="$router.push('/templates/new')">
          <el-icon><Plus /></el-icon>
          创建表单模板
        </el-button>
        <el-button size="large" @click="$router.push('/templates')">
          <el-icon><View /></el-icon>
          查看表单模板
        </el-button>
        <el-button size="large" @click="$router.push('/records')">
          <el-icon><List /></el-icon>
          查看表单记录
        </el-button>
      </div>
    </el-card>

    <el-card class="recent-records" shadow="never" v-loading="loading">
      <template #header>
        <div class="card-header">
          <span>最近提交的表单记录</span>
          <el-button link @click="$router.push('/records')">查看全部</el-button>
        </div>
      </template>
      <el-table :data="recentRecords" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="templateName" label="表单模板" />
        <el-table-column prop="submitterName" label="提交者" width="120" />
        <el-table-column prop="createdAt" label="提交时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewRecord(row.id)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="recentRecords.length === 0" description="暂无记录" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Document, List, User, Plus, View } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores';
import { getTemplateList, getRecordList } from '@/api';
import type { RecordListItem } from '@/types';

const router = useRouter();
const userStore = useUserStore();
const loading = ref(false);

const stats = ref({
  templateCount: 0,
  recordCount: 0,
});

const recentRecords = ref<RecordListItem[]>([]);

async function loadData(): Promise<void> {
  loading.value = true;
  try {
    const [templateRes, recordRes] = await Promise.all([
      getTemplateList({ pageSize: 1 }),
      getRecordList({ pageSize: 5 }),
    ]);
    
    stats.value.templateCount = templateRes.total;
    stats.value.recordCount = recordRes.total;
    recentRecords.value = recordRes.list;
  } finally {
    loading.value = false;
  }
}

function formatDate(date: string): string {
  return new Date(date).toLocaleString('zh-CN');
}

function viewRecord(id: number): void {
  router.push(`/records/${id}`);
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.home-view {
  max-width: 1200px;
  margin: 0 auto;
}

.stat-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.quick-actions {
  margin-top: 20px;
}

.actions {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.recent-records {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
