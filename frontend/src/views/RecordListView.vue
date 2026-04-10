<template>
  <div class="record-list-view">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-select
              v-model="selectedTemplateId"
              placeholder="筛选模板"
              clearable
              style="width: 200px"
              @change="handleFilterChange"
            >
              <el-option
                v-for="template in templates"
                :key="template.id"
                :label="template.name"
                :value="template.id"
              />
            </el-select>
          </div>
          <span>表单记录列表</span>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="recordList"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="templateName" label="表单模板" min-width="150" />
        <el-table-column prop="schemaVersion" label="Schema版本" width="120" />
        <el-table-column prop="submitterName" label="提交者" width="120" />
        <el-table-column prop="createdAt" label="提交时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewRecord(row.id)">
              查看
            </el-button>
            <el-button link type="primary" @click="editRecord(row.id)">
              编辑
            </el-button>
            <el-button link type="danger" @click="deleteRecordById(row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getRecordList, deleteRecord, getTemplateList } from '@/api';
import type { RecordListItem, TemplateListItem } from '@/types';

const router = useRouter();
const loading = ref(false);
const recordList = ref<RecordListItem[]>([]);
const templates = ref<TemplateListItem[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(10);
const selectedTemplateId = ref<number | undefined>(undefined);

async function loadTemplates(): Promise<void> {
  try {
    const res = await getTemplateList({ pageSize: 100 });
    templates.value = res.list;
  } catch (error) {
    console.error('加载模板列表失败:', error);
  }
}

async function loadData(): Promise<void> {
  loading.value = true;
  try {
    const res = await getRecordList({
      page: page.value,
      pageSize: pageSize.value,
      templateId: selectedTemplateId.value,
    });
    recordList.value = res.list;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
}

function handleFilterChange(): void {
  page.value = 1;
  loadData();
}

function handleSizeChange(val: number): void {
  pageSize.value = val;
  loadData();
}

function handlePageChange(val: number): void {
  page.value = val;
  loadData();
}

function formatDate(date: string): string {
  return new Date(date).toLocaleString('zh-CN');
}

function viewRecord(id: number): void {
  router.push(`/records/${id}`);
}

function editRecord(id: number): void {
  router.push(`/records/${id}/edit`);
}

async function deleteRecordById(id: number): Promise<void> {
  try {
    await ElMessageBox.confirm('确定要删除该记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    
    await deleteRecord(id);
    ElMessage.success('删除成功');
    loadData();
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  loadTemplates();
  loadData();
});
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  gap: 12px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
