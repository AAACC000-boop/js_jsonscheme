<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { FormSchema, ValidationError, SchemaField } from '../types';

const props = defineProps<{
  schema: FormSchema;
  initialData?: Record<string, any>;
  readonly?: boolean;
}>();

const emit = defineEmits<{
  submit: [data: Record<string, any>];
  'validation-error': [errors: ValidationError[]];
}>();

const formData = ref<Record<string, any>>({});
const errors = ref<Map<string, string>>(new Map());

const initializeForm = () => {
  const initial: Record<string, any> = props.initialData || {};
  for (const field of props.schema.fields) {
    if (initial[field.key] !== undefined) {
      formData.value[field.key] = initial[field.key];
    } else if (field.defaultValue !== undefined) {
      formData.value[field.key] = field.defaultValue;
    } else if (field.type === 'array<string>') {
      formData.value[field.key] = [];
    } else if (field.type === 'boolean') {
      formData.value[field.key] = false;
    } else {
      formData.value[field.key] = '';
    }
  }
};

watch(
  () => props.schema,
  () => initializeForm(),
  { immediate: true, deep: true },
);

watch(
  () => props.initialData,
  (newVal) => {
    if (newVal) {
      for (const key of Object.keys(newVal)) {
        formData.value[key] = newVal[key];
      }
    }
  },
  { deep: true },
);

const validateField = (field: SchemaField, value: any): string | null => {
  if (field.required && (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0))) {
    return `${field.label} 是必填字段`;
  }

  if (value === undefined || value === null || value === '') {
    return null;
  }

  switch (field.type) {
    case 'number': {
      const num = Number(value);
      if (isNaN(num)) return `${field.label} 必须是数字`;
      if (field.validators?.min !== undefined && num < field.validators.min) {
        return `${field.label} 不能小于 ${field.validators.min}`;
      }
      if (field.validators?.max !== undefined && num > field.validators.max) {
        return `${field.label} 不能大于 ${field.validators.max}`;
      }
      break;
    }
    case 'string':
    case 'textarea': {
      if (field.validators?.minLength !== undefined && String(value).length < field.validators.minLength) {
        return `${field.label} 长度不能少于 ${field.validators.minLength} 个字符`;
      }
      if (field.validators?.maxLength !== undefined && String(value).length > field.validators.maxLength) {
        return `${field.label} 长度不能超过 ${field.validators.maxLength} 个字符`;
      }
      break;
    }
    case 'array<string>': {
      if (!Array.isArray(value)) return `${field.label} 格式错误`;
      if (field.validators?.minLength !== undefined && value.length < field.validators.minLength) {
        return `${field.label} 至少需要选择 ${field.validators.minLength} 项`;
      }
      if (field.validators?.maxLength !== undefined && value.length > field.validators.maxLength) {
        return `${field.label} 最多选择 ${field.validators.maxLength} 项`;
      }
      break;
    }
  }

  return null;
};

const validate = (): boolean => {
  errors.value.clear();
  const validationErrors: ValidationError[] = [];

  for (const field of props.schema.fields) {
    const error = validateField(field, formData.value[field.key]);
    if (error) {
      errors.value.set(field.key, error);
      validationErrors.push({ field: field.key, message: error });
    }
  }

  if (validationErrors.length > 0) {
    emit('validation-error', validationErrors);
    return false;
  }

  return true;
};

const handleSubmit = () => {
  if (validate()) {
    emit('submit', { ...formData.value });
  }
};

const handleBlur = (field: SchemaField) => {
  const error = validateField(field, formData.value[field.key]);
  if (error) {
    errors.value.set(field.key, error);
  } else {
    errors.value.delete(field.key);
  }
};

const getFieldError = (key: string) => errors.value.get(key);
</script>

<template>
  <form @submit.prevent="handleSubmit" class="dynamic-form">
    <div v-for="field in schema.fields" :key="field.key" class="form-field">
      <label class="field-label">
        {{ field.label }}
        <span v-if="field.required" class="required-mark">*</span>
      </label>

      <div
        class="field-input"
        :class="{ 'has-error': getFieldError(field.key), 'readonly': readonly }"
      >
        <input
          v-if="field.type === 'string'"
          v-model="formData[field.key]"
          :placeholder="field.placeholder"
          :readonly="readonly"
          @blur="handleBlur(field)"
          type="text"
        />

        <input
          v-else-if="field.type === 'number'"
          v-model.number="formData[field.key]"
          :placeholder="field.placeholder"
          :readonly="readonly"
          @blur="handleBlur(field)"
          type="number"
        />

        <label v-else-if="field.type === 'boolean'" class="checkbox-wrapper">
          <input
            type="checkbox"
            v-model="formData[field.key]"
            :disabled="readonly"
            @change="handleBlur(field)"
          />
          <span>{{ formData[field.key] ? '是' : '否' }}</span>
        </label>

        <select
          v-else-if="field.type === 'select'"
          v-model="formData[field.key]"
          :disabled="readonly"
          @change="handleBlur(field)"
        >
          <option value="">请选择</option>
          <option v-for="opt in field.options" :key="opt" :value="opt">
            {{ opt }}
          </option>
        </select>

        <textarea
          v-else-if="field.type === 'textarea'"
          v-model="formData[field.key]"
          :placeholder="field.placeholder"
          :readonly="readonly"
          @blur="handleBlur(field)"
          :rows="4"
        />

        <div v-else-if="field.type === 'array<string>'" class="array-input">
          <div v-if="readonly" class="array-readonly">
            <span v-for="(item, idx) in formData[field.key]" :key="idx" class="tag">
              {{ item }}
            </span>
          </div>
          <div v-else class="array-editable">
            <div class="checkbox-group">
              <label v-for="opt in field.options" :key="opt" class="checkbox-item">
                <input
                  type="checkbox"
                  :value="opt"
                  v-model="formData[field.key]"
                  @change="handleBlur(field)"
                />
                <span>{{ opt }}</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <p v-if="getFieldError(field.key)" class="field-error">
        {{ getFieldError(field.key) }}
      </p>
    </div>

    <div v-if="!readonly" class="form-actions">
      <button type="submit" class="btn btn-primary">提交</button>
    </div>
  </form>
</template>

<style scoped>
.dynamic-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.required-mark {
  color: #ff4d4f;
  margin-left: 2px;
}

.field-input {
  position: relative;
}

.field-input input,
.field-input select,
.field-input textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.field-input textarea {
  resize: vertical;
}

.field-input input:focus,
.field-input select:focus,
.field-input textarea:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.has-error input,
.has-error select,
.has-error textarea {
  border-color: #ff4d4f;
}

.readonly input,
.readonly select,
.readonly textarea {
  background: #f5f5f5;
  color: #666;
}

.checkbox-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.checkbox-wrapper input[type='checkbox'] {
  width: auto;
}

.array-input {
  min-height: 40px;
}

.array-readonly {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 0;
}

.tag {
  padding: 4px 12px;
  background: #e6f7ff;
  color: #1890ff;
  border-radius: 4px;
  font-size: 13px;
}

.checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 8px 0;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 14px;
}

.field-error {
  margin: 4px 0 0 0;
  color: #ff4d4f;
  font-size: 12px;
}

.form-actions {
  padding-top: 12px;
}

.btn {
  padding: 10px 24px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}

.btn-primary {
  background: #1890ff;
  color: white;
}

.btn-primary:hover {
  background: #40a9ff;
}
</style>
