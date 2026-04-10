<script setup lang="ts">
import { ref, watch } from 'vue';
import type { FormSchemaEditor, SchemaField, FieldType } from '../types';

const props = defineProps<{
  modelValue: FormSchemaEditor;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: FormSchemaEditor];
}>();

const fieldTypes: { value: FieldType; label: string }[] = [
  { value: 'string', label: '字符串' },
  { value: 'number', label: '数字' },
  { value: 'boolean', label: '布尔值' },
  { value: 'select', label: '下拉选择' },
  { value: 'textarea', label: '多行文本' },
  { value: 'array<string>', label: '字符串数组' },
];

const localSchema = ref<FormSchemaEditor>({ ...props.modelValue });

watch(
  () => props.modelValue,
  (newVal) => {
    localSchema.value = { ...newVal };
  },
  { deep: true },
);

watch(
  localSchema,
  (newVal) => {
    emit('update:modelValue', newVal);
  },
  { deep: true },
);

const addField = () => {
  const newField: SchemaField = {
    key: `field_${Date.now()}`,
    label: '新字段',
    type: 'string',
    required: false,
    placeholder: '',
    validators: {},
  };
  localSchema.value.fields.push(newField);
};

const removeField = (index: number) => {
  localSchema.value.fields.splice(index, 1);
};

const moveField = (index: number, direction: -1 | 1) => {
  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= localSchema.value.fields.length) return;
  const fields = [...localSchema.value.fields];
  const temp = fields[index];
  fields[index] = fields[newIndex]!;
  fields[newIndex] = temp!;
  localSchema.value.fields = fields;
};
</script>

<template>
  <div class="schema-editor">
    <div class="schema-header">
      <div class="form-group">
        <label>表单名称</label>
        <input v-model="localSchema.name" type="text" placeholder="输入表单名称" />
      </div>
      <div class="form-group">
        <label>表单描述</label>
        <input v-model="localSchema.description" type="text" placeholder="输入表单描述" />
      </div>
    </div>

    <div class="fields-section">
      <div class="section-header">
        <h3>字段列表</h3>
        <button type="button" @click="addField" class="btn btn-primary">
          + 添加字段
        </button>
      </div>

      <div class="fields-list">
        <div
          v-for="(field, index) in localSchema.fields"
          :key="field.key"
          class="field-item"
        >
          <div class="field-header">
            <span class="field-order">{{ index + 1 }}</span>
            <div class="field-actions">
              <button
                type="button"
                @click="moveField(index, -1)"
                :disabled="index === 0"
                class="btn-icon"
              >
                ↑
              </button>
              <button
                type="button"
                @click="moveField(index, 1)"
                :disabled="index === localSchema.fields.length - 1"
                class="btn-icon"
              >
                ↓
              </button>
              <button type="button" @click="removeField(index)" class="btn-icon btn-danger">
                ×
              </button>
            </div>
          </div>

          <div class="field-body">
            <div class="form-row">
              <div class="form-group">
                <label>字段Key</label>
                <input v-model="field.key" type="text" placeholder="field_key" />
              </div>
              <div class="form-group">
                <label>字段Label</label>
                <input v-model="field.label" type="text" placeholder="显示名称" />
              </div>
              <div class="form-group">
                <label>字段类型</label>
                <select v-model="field.type">
                  <option v-for="t in fieldTypes" :key="t.value" :value="t.value">
                    {{ t.label }}
                  </option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>默认值</label>
                <input
                  v-if="field.type === 'boolean'"
                  type="checkbox"
                  :checked="field.defaultValue"
                  @change="(e) => (field.defaultValue = (e.target as HTMLInputElement).checked)"
                />
                <input
                  v-else-if="field.type === 'number'"
                  type="number"
                  v-model.number="field.defaultValue"
                />
                <input v-else type="text" v-model="field.defaultValue" />
              </div>
              <div class="form-group">
                <label>占位符</label>
                <input v-model="field.placeholder" type="text" />
              </div>
              <div class="form-group">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="field.required" />
                  必填
                </label>
              </div>
            </div>

            <div v-if="field.type === 'select'" class="form-group">
              <label>选项（逗号分隔）</label>
              <input
                type="text"
                :value="field.options?.join(', ')"
                @input="(e) => (field.options = (e.target as HTMLInputElement).value.split(',').map((s) => s.trim()).filter(Boolean))"
                placeholder="选项1, 选项2, 选项3"
              />
            </div>

            <div class="validators-section">
              <h4>验证规则</h4>
              <div class="form-row">
                <div v-if="field.type === 'number'" class="form-group">
                  <label>最小值</label>
                  <input
                    type="number"
                    v-model.number="field.validators!.min"
                    placeholder="不限"
                    min="0"
                  />
                </div>
                <div v-if="field.type === 'number'" class="form-group">
                  <label>最大值</label>
                  <input
                    type="number"
                    v-model.number="field.validators!.max"
                    placeholder="不限"
                    min="0"
                  />
                </div>
                <div
                  v-if="['string', 'textarea', 'array<string>'].includes(field.type)"
                  class="form-group"
                >
                  <label>最小长度</label>
                  <input
                    type="number"
                    v-model.number="field.validators!.minLength"
                    placeholder="不限"
                    min="0"
                  />
                </div>
                <div
                  v-if="['string', 'textarea', 'array<string>'].includes(field.type)"
                  class="form-group"
                >
                  <label>最大长度</label>
                  <input
                    type="number"
                    v-model.number="field.validators!.maxLength"
                    placeholder="不限"
                    min="0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.schema-editor {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
}

.schema-header {
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.fields-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.field-header {
  background: #f5f5f5;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.field-order {
  font-weight: 600;
  color: #666;
}

.field-actions {
  display: flex;
  gap: 8px;
}

.field-body {
  padding: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
  color: #444;
}

.form-group input,
.form-group select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.checkbox-label {
  flex-direction: row !important;
  align-items: center;
  gap: 8px !important;
  cursor: pointer;
}

.validators-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.validators-section h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #666;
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

.btn-icon {
  width: 28px;
  height: 28px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-icon:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-danger {
  border-color: #ff4d4f;
  color: #ff4d4f;
}
</style>
