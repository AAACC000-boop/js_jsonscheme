<template>
  <div class="schema-editor">
    <div class="editor-header">
      <h3>Schema编辑器</h3>
      <el-button type="primary" @click="addField">
        <el-icon><Plus /></el-icon>
        添加字段
      </el-button>
    </div>

    <div class="fields-container">
      <div v-if="fields.length === 0" class="empty-tip">
        <el-empty description="暂无字段，点击上方按钮添加" />
      </div>
      <draggable
        v-else
        v-model="fields"
        item-key="key"
        handle=".drag-handle"
        class="fields-list"
      >
        <template #item="{ element, index }">
          <div class="field-wrapper">
            <div class="drag-handle">
              <el-icon><Rank /></el-icon>
            </div>
            <FieldEditor
              v-model="fields[index]"
              :index="index"
              @remove="removeField"
            />
          </div>
        </template>
      </draggable>
    </div>

    <div class="editor-footer">
      <el-button @click="$emit('cancel')">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { Plus, Rank } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import draggable from 'vuedraggable';
import FieldEditor from './FieldEditor.vue';
import type { SchemaField, FormSchema } from '@/types';

interface Props {
  modelValue?: FormSchema;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => ({ version: 1, fields: [] }),
});

const emit = defineEmits<{
  'update:modelValue': [value: FormSchema];
  'save': [value: FormSchema];
  'cancel': [];
}>();

const fields = ref<SchemaField[]>([]);

// 初始化字段列表
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue?.fields) {
      fields.value = JSON.parse(JSON.stringify(newValue.fields));
    }
  },
  { immediate: true, deep: true },
);

// 添加字段
function addField(): void {
  fields.value.push({
    key: `field_${fields.value.length + 1}`,
    label: `字段 ${fields.value.length + 1}`,
    type: 'string',
    required: false,
    placeholder: '',
    validators: {},
    options: [],
  });
}

// 删除字段
function removeField(index: number): void {
  fields.value.splice(index, 1);
}

// 验证字段
function validateFields(): boolean {
  const keys = new Set<string>();
  
  for (let i = 0; i < fields.value.length; i++) {
    const field = fields.value[i];
    
    if (!field.key || field.key.trim() === '') {
      ElMessage.error(`字段 #${i + 1} 的标识不能为空`);
      return false;
    }
    
    if (!field.label || field.label.trim() === '') {
      ElMessage.error(`字段 #${i + 1} 的标签不能为空`);
      return false;
    }
    
    if (keys.has(field.key)) {
      ElMessage.error(`字段标识 "${field.key}" 重复`);
      return false;
    }
    keys.add(field.key);
    
    // 验证select/array类型的options
    if ((field.type === 'select' || field.type === 'array') && 
        (!field.options || field.options.length === 0)) {
      ElMessage.error(`字段 "${field.label}" 需要至少配置一个选项`);
      return false;
    }
    
    // 验证options的完整性
    if (field.options && field.options.length > 0) {
      for (let j = 0; j < field.options.length; j++) {
        const opt = field.options[j];
        if (!opt.label || opt.value === undefined || opt.value === '') {
          ElMessage.error(`字段 "${field.label}" 的选项 #${j + 1} 不完整`);
          return false;
        }
      }
    }
  }
  
  return true;
}

// 保存
function handleSave(): void {
  if (!validateFields()) {
    return;
  }
  
  const schema: FormSchema = {
    version: props.modelValue?.version || 1,
    fields: fields.value,
  };
  
  emit('update:modelValue', schema);
  emit('save', schema);
}
</script>

<style scoped>
.schema-editor {
  padding: 20px;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.editor-header h3 {
  margin: 0;
}

.fields-container {
  min-height: 200px;
}

.empty-tip {
  padding: 40px 0;
}

.fields-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field-wrapper {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.drag-handle {
  padding: 12px 8px;
  cursor: move;
  color: #909399;
  display: flex;
  align-items: center;
}

.drag-handle:hover {
  color: #409eff;
}

.editor-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}
</style>
