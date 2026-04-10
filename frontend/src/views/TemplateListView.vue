<template>
  <div class="template-list-view">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索模板名称"
              style="width: 300px"
              clearable
              @keyup.enter="handleSearch"
            >
              <template #append>
                <el-button @click="handleSearch">
                  <el-icon><Search /></el-icon>
                </el-button>
              </template>
            </el-input>
          </div>
          <el-button type="primary" @click="$router.push('/templates/new')">
            <el-icon><Plus /></el-icon>
            创建模板
          </el-button>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="templateList"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="模板名称" min-width="150" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.description || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="fieldCount" label="字段数" width="80" />
        <el-table-column prop="schemaVersion" label="版本" width="80" />
        <el-table-column prop="creatorName" label="创建者" width="120" />
        <el-table-column prop="updatedAt" label="更新时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="fillForm(row.id)">
              填写
            </el-button>
            <el-button link type="primary" @click="viewDetail(row.id)">
              详情
            </el-button>
            <el-button link type="primary" @click="editTemplate(row.id)">
              编辑
            </el-button>
            <el-button link type="danger" @click="deleteTemplate(row.id)">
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
import { Plus, Search } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getTemplateList, deleteTemplate } from '@/api';
import type { TemplateListItem } from '@/types';

const router = useRouter();
const loading = ref(false);
const templateList = ref<TemplateListItem[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(10);
const searchKeyword = ref('');

async function loadData(): Promise<void> {
  loading.value = true;
  try {
    const res = await getTemplateList({
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
    });
    templateList.value = res.list;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
}

function handleSearch(): void {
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

function fillForm(id: number): void {
  router.push(`/templates/${id}/fill`);
}

function viewDetail(id: number): void {
  router.push(`/templates/${id}`);
}

function editTemplate(id: number): void {
  router.push(`/templates/${id}/edit`);
}

async function deleteTemplateById(id: number): Promise<void> {
  try {
    await ElMessageBox.confirm('确定要删除该模板吗？相关的表单记录也会被删除。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    
    await deleteTemplate(id);
    ElMessage.success('删除成功');
    loadData();
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
