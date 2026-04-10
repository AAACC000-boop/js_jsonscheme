<template>
  <div class="dynamic-form">
    <el-form
      ref="formRef"
      :model="formData"
      label-position="top"
      :disabled="disabled"
    >
      <FormField
        v-for="field in schema.fields"
        :key="field.key"
        :field="field"
        v-model="formData[field.key]"
      />
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, reactive } from 'vue';
import type { FormInstance } from 'element-plus';
import FormField from './FormField.vue';
import type { FormSchema, FormData, FormDataValue } from '@/types';

interface Props {
  schema: FormSchema;
  modelValue?: FormData;
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => ({}),
  disabled: false,
});

const emit = defineEmits<{
  'update:modelValue': [value: FormData];
}>();

const formRef = ref<FormInstance>();
const formData = reactive<FormData>({});

// 初始化表单数据
function initFormData(): void {
  // 清空现有数据
  Object.keys(formData).forEach((key) => {
    delete formData[key];
  });

  // 根据schema初始化字段
  for (const field of props.schema.fields) {
    const existingValue = props.modelValue?.[field.key];
    
    if (existingValue !== undefined) {
      // 使用传入的值
      formData[field.key] = existingValue;
    } else if (field.defaultValue !== undefined) {
      // 使用默认值
      formData[field.key] = field.defaultValue as FormDataValue;
    } else {
      // 根据类型设置空值
      switch (field.type) {
        case 'string':
        case 'textarea':
          formData[field.key] = '';
          break;
        case 'number':
          formData[field.key] = undefined;
          break;
        case 'boolean':
          formData[field.key] = false;
          break;
        case 'select':
          formData[field.key] = '';
          break;
        case 'array':
          formData[field.key] = [];
          break;
        default:
          formData[field.key] = '';
      }
    }
  }
}

// 监听schema变化
watch(
  () => props.schema,
  () => {
    initFormData();
  },
  { immediate: true, deep: true },
);

// 监听modelValue变化（用于回填）
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue) {
      Object.assign(formData, newValue);
    }
  },
  { deep: true },
);

// 监听formData变化并通知父组件
watch(
  () => ({ ...formData }),
  (newValue) => {
    emit('update:modelValue', newValue);
  },
  { deep: true },
);

// 验证表单
async function validate(): Promise<boolean> {
  if (!formRef.value) return false;
  try {
    await formRef.value.validate();
    return true;
  } catch {
    return false;
  }
}

// 重置表单
function reset(): void {
  if (formRef.value) {
    formRef.value.resetFields();
  }
  initFormData();
}

// 获取表单数据
function getFormData(): FormData {
  return { ...formData };
}

// 暴露方法给父组件
defineExpose({
  validate,
  reset,
  getFormData,
});
</script>

<style scoped>
.dynamic-form {
  padding: 20px;
}
</style>
