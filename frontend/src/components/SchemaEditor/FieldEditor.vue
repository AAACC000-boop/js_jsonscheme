<template>
  <div class="field-editor">
    <el-card shadow="never" class="field-card">
      <template #header>
        <div class="field-header">
          <span>字段 #{{ index + 1 }}</span>
          <el-button
            type="danger"
            link
            size="small"
            @click="$emit('remove', index)"
          >
            <el-icon><Delete /></el-icon>
            删除
          </el-button>
        </div>
      </template>

      <el-form :model="field" label-position="top" size="small">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="字段标识 (key)" required>
              <el-input
                v-model="field.key"
                placeholder="如: username"
                @blur="validateKey"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="字段标签 (label)" required>
              <el-input
                v-model="field.label"
                placeholder="如: 用户名"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="字段类型" required>
              <el-select v-model="field.type" style="width: 100%">
                <el-option
                  v-for="type in fieldTypes"
                  :key="type.value"
                  :label="type.label"
                  :value="type.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否必填">
              <el-switch v-model="field.required" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="占位提示 (placeholder)">
          <el-input
            v-model="field.placeholder"
            placeholder="请输入占位提示文本"
          />
        </el-form-item>

        <el-form-item label="字段描述">
          <el-input
            v-model="field.description"
            type="textarea"
            :rows="2"
            placeholder="请输入字段描述"
          />
        </el-form-item>

        <!-- 默认值 -->
        <el-form-item label="默认值">
          <el-input
            v-if="field.type === 'string' || field.type === 'textarea'"
            v-model="field.defaultValue"
            placeholder="请输入默认值"
          />
          <el-input-number
            v-else-if="field.type === 'number'"
            v-model="field.defaultValue"
            placeholder="请输入默认值"
          />
          <el-switch
            v-else-if="field.type === 'boolean'"
            v-model="field.defaultValue"
          />
          <el-select
            v-else-if="field.type === 'select'"
            v-model="field.defaultValue"
            placeholder="请选择默认值"
          >
            <el-option
              v-for="opt in field.options"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <el-select
            v-else-if="field.type === 'array'"
            v-model="field.defaultValue"
            multiple
            placeholder="请选择默认值"
          >
            <el-option
              v-for="opt in field.options"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>

        <!-- Select类型选项配置 -->
        <template v-if="field.type === 'select' || field.type === 'array'">
          <el-divider content-position="left">选项配置</el-divider>
          <div
            v-for="(option, optIndex) in field.options"
            :key="optIndex"
            class="option-item"
          >
            <el-row :gutter="8">
              <el-col :span="10">
                <el-input
                  v-model="option.label"
                  placeholder="选项标签"
                  size="small"
                />
              </el-col>
              <el-col :span="10">
                <el-input
                  v-model="option.value"
                  placeholder="选项值"
                  size="small"
                />
              </el-col>
              <el-col :span="4">
                <el-button
                  type="danger"
                  link
                  size="small"
                  @click="removeOption(optIndex)"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-col>
            </el-row>
          </div>
          <el-button
            type="primary"
            link
            size="small"
            @click="addOption"
          >
            <el-icon><Plus /></el-icon>
            添加选项
          </el-button>
        </template>

        <!-- 验证器配置 -->
        <el-divider content-position="left">验证规则</el-divider>
        <el-row :gutter="16">
          <template v-if="field.type === 'number'">
            <el-col :span="12">
              <el-form-item label="最小值">
                <el-input-number
                  v-model="field.validators.min"
                  style="width: 100%"
                  placeholder="最小值"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="最大值">
                <el-input-number
                  v-model="field.validators.max"
                  style="width: 100%"
                  placeholder="最大值"
                />
              </el-form-item>
            </el-col>
          </template>
          <template v-if="field.type === 'string' || field.type === 'textarea' || field.type === 'array'">
            <el-col :span="12">
              <el-form-item label="最小长度">
                <el-input-number
                  v-model="field.validators.minLength"
                  style="width: 100%"
                  placeholder="最小长度"
                  :min="0"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="最大长度">
                <el-input-number
                  v-model="field.validators.maxLength"
                  style="width: 100%"
                  placeholder="最大长度"
                  :min="0"
                />
              </el-form-item>
            </el-col>
          </template>
          <template v-if="field.type === 'string'">
            <el-col :span="24">
              <el-form-item label="正则表达式">
                <el-input
                  v-model="field.validators.pattern"
                  placeholder="如: ^[a-zA-Z0-9]+$"
                />
              </el-form-item>
            </el-col>
          </template>
        </el-row>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { Delete, Plus } from '@element-plus/icons-vue';
import type { SchemaField, FieldType, SelectOption } from '@/types';

interface Props {
  modelValue: SchemaField;
  index: number;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'update:modelValue': [value: SchemaField];
  'remove': [index: number];
}>();

const fieldTypes = [
  { label: '文本 (string)', value: 'string' as FieldType },
  { label: '数字 (number)', value: 'number' as FieldType },
  { label: '布尔值 (boolean)', value: 'boolean' as FieldType },
  { label: '下拉选择 (select)', value: 'select' as FieldType },
  { label: '多行文本 (textarea)', value: 'textarea' as FieldType },
  { label: '数组 (array)', value: 'array' as FieldType },
];

// 创建响应式字段对象
const field = reactive<SchemaField>({
  key: props.modelValue.key || '',
  label: props.modelValue.label || '',
  type: props.modelValue.type || 'string',
  required: props.modelValue.required ?? false,
  placeholder: props.modelValue.placeholder || '',
  description: props.modelValue.description || '',
  defaultValue: props.modelValue.defaultValue,
  options: props.modelValue.options ? [...props.modelValue.options] : [],
  validators: props.modelValue.validators ? { ...props.modelValue.validators } : {},
});

// 监听变化并通知父组件
watch(
  () => ({ ...field }),
  (newValue) => {
    emit('update:modelValue', { ...newValue });
  },
  { deep: true },
);

// 添加选项
function addOption(): void {
  if (!field.options) {
    field.options = [];
  }
  field.options.push({ label: '', value: '' });
}

// 删除选项
function removeOption(index: number): void {
  if (field.options) {
    field.options.splice(index, 1);
  }
}

// 验证key格式
function validateKey(): void {
  // 只允许字母、数字、下划线
  field.key = field.key.replace(/[^a-zA-Z0-9_]/g, '');
}
</script>

<style scoped>
.field-editor {
  margin-bottom: 16px;
}

.field-card {
  border: 1px solid #e4e7ed;
}

.field-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.option-item {
  margin-bottom: 8px;
}
</style>
