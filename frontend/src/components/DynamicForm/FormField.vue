<template>
  <el-form-item
    :label="field.label"
    :prop="field.key"
    :required="field.required"
    :rules="fieldRules"
  >
    <template v-if="field.description" #label>
      <span>{{ field.label }}</span>
      <el-tooltip v-if="field.description" :content="field.description" placement="top">
        <el-icon class="info-icon"><InfoFilled /></el-icon>
      </el-tooltip>
    </template>

    <!-- String 类型 -->
    <el-input
      v-if="field.type === 'string'"
      v-model="modelValue"
      :placeholder="field.placeholder"
      clearable
    />

    <!-- Textarea 类型 -->
    <el-input
      v-else-if="field.type === 'textarea'"
      v-model="modelValue"
      type="textarea"
      :rows="4"
      :placeholder="field.placeholder"
    />

    <!-- Number 类型 -->
    <el-input-number
      v-else-if="field.type === 'number'"
      v-model="modelValue"
      :placeholder="field.placeholder"
      style="width: 100%"
      :min="field.validators?.min"
      :max="field.validators?.max"
    />

    <!-- Boolean 类型 -->
    <el-switch
      v-else-if="field.type === 'boolean'"
      v-model="modelValue"
      :active-text="'是'"
      :inactive-text="'否'"
    />

    <!-- Select 类型 -->
    <el-select
      v-else-if="field.type === 'select'"
      v-model="modelValue"
      :placeholder="field.placeholder || '请选择'"
      style="width: 100%"
      clearable
    >
      <el-option
        v-for="opt in field.options"
        :key="opt.value"
        :label="opt.label"
        :value="opt.value"
      />
    </el-select>

    <!-- Array 类型 -->
    <el-select
      v-else-if="field.type === 'array'"
      v-model="modelValue"
      multiple
      :placeholder="field.placeholder || '请选择'"
      style="width: 100%"
      clearable
    >
      <el-option
        v-for="opt in field.options"
        :key="opt.value"
        :label="opt.label"
        :value="opt.value"
      />
    </el-select>
  </el-form-item>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { InfoFilled } from '@element-plus/icons-vue';
import type { SchemaField, FormDataValue } from '@/types';
import type { FormItemRule } from 'element-plus';

interface Props {
  field: SchemaField;
  modelValue?: FormDataValue;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'update:modelValue': [value: FormDataValue];
}>();

// 使用computed实现v-model
const modelValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 生成验证规则
const fieldRules = computed<FormItemRule[]>(() => {
  const rules: FormItemRule[] = [];
  
  // 必填验证
  if (props.field.required) {
    rules.push({
      required: true,
      message: `${props.field.label}不能为空`,
      trigger: 'blur',
    });
  }
  
  // 类型特定验证
  if (props.field.validators) {
    const validators = props.field.validators;
    
    // 字符串长度验证
    if (props.field.type === 'string' || props.field.type === 'textarea') {
      if (validators.minLength !== undefined || validators.maxLength !== undefined) {
        rules.push({
          validator: (_rule, value, callback) => {
            if (!value) {
              callback();
              return;
            }
            const strValue = String(value);
            if (validators.minLength !== undefined && strValue.length < validators.minLength) {
              callback(new Error(`${props.field.label}长度不能少于${validators.minLength}个字符`));
              return;
            }
            if (validators.maxLength !== undefined && strValue.length > validators.maxLength) {
              callback(new Error(`${props.field.label}长度不能超过${validators.maxLength}个字符`));
              return;
            }
            callback();
          },
          trigger: 'blur',
        });
      }
      
      // 正则验证
      if (validators.pattern) {
        rules.push({
          pattern: new RegExp(validators.pattern),
          message: `${props.field.label}格式不正确`,
          trigger: 'blur',
        });
      }
    }
    
    // 数字范围验证
    if (props.field.type === 'number') {
      if (validators.min !== undefined) {
        rules.push({
          type: 'number',
          min: validators.min,
          message: `${props.field.label}不能小于${validators.min}`,
          trigger: 'blur',
        });
      }
      if (validators.max !== undefined) {
        rules.push({
          type: 'number',
          max: validators.max,
          message: `${props.field.label}不能大于${validators.max}`,
          trigger: 'blur',
        });
      }
    }
    
    // 数组长度验证
    if (props.field.type === 'array') {
      if (validators.minLength !== undefined || validators.maxLength !== undefined) {
        rules.push({
          validator: (_rule, value: unknown[], callback) => {
            if (!value || !Array.isArray(value)) {
              callback();
              return;
            }
            if (validators.minLength !== undefined && value.length < validators.minLength) {
              callback(new Error(`${props.field.label}至少需要选择${validators.minLength}项`));
              return;
            }
            if (validators.maxLength !== undefined && value.length > validators.maxLength) {
              callback(new Error(`${props.field.label}最多只能选择${validators.maxLength}项`));
              return;
            }
            callback();
          },
          trigger: 'change',
        });
      }
    }
  }
  
  return rules;
});
</script>

<style scoped>
.info-icon {
  margin-left: 4px;
  color: #909399;
  cursor: help;
}
</style>
