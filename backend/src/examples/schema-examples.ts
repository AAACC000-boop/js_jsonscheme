/**
 * @fileoverview Schema示例数据
 * @description 提供5个代表性的表单Schema示例，用于演示系统功能
 */

import type { FormSchema } from '../common/types';

/**
 * 示例1: 用户信息登记表
 * 展示基本的字符串、数字、选择字段类型
 */
export const userInfoSchema: FormSchema = {
  version: 1,
  fields: [
    {
      key: 'name',
      label: '姓名',
      type: 'string',
      required: true,
      placeholder: '请输入您的姓名',
      validators: {
        minLength: 2,
        maxLength: 20,
      },
      description: '请输入真实姓名',
    },
    {
      key: 'age',
      label: '年龄',
      type: 'number',
      required: true,
      validators: {
        min: 1,
        max: 150,
      },
      description: '请输入您的年龄',
    },
    {
      key: 'gender',
      label: '性别',
      type: 'select',
      required: true,
      options: [
        { label: '男', value: 'male' },
        { label: '女', value: 'female' },
        { label: '保密', value: 'secret' },
      ],
      description: '请选择您的性别',
    },
    {
      key: 'phone',
      label: '手机号码',
      type: 'string',
      required: true,
      placeholder: '请输入手机号码',
      validators: {
        pattern: '^1[3-9]\\d{9}$',
      },
      description: '请输入11位手机号码',
    },
    {
      key: 'email',
      label: '电子邮箱',
      type: 'string',
      required: false,
      placeholder: '请输入电子邮箱',
      validators: {
        pattern: '^[\\w-]+(\\.[\\w-]+)*@[\\w-]+(\\.[\\w-]+)+$',
      },
      description: '请输入有效的邮箱地址',
    },
    {
      key: 'address',
      label: '详细地址',
      type: 'textarea',
      required: false,
      placeholder: '请输入您的详细地址',
      validators: {
        maxLength: 200,
      },
      description: '请输入详细的联系地址',
    },
  ],
};

/**
 * 示例2: 产品反馈表单
 * 展示textarea、array类型和复杂验证
 */
export const productFeedbackSchema: FormSchema = {
  version: 1,
  fields: [
    {
      key: 'product_name',
      label: '产品名称',
      type: 'string',
      required: true,
      placeholder: '请输入产品名称',
    },
    {
      key: 'satisfaction',
      label: '满意度评分',
      type: 'number',
      required: true,
      validators: {
        min: 1,
        max: 10,
      },
      description: '请为产品打分，1-10分',
    },
    {
      key: 'usage_duration',
      label: '使用时长',
      type: 'select',
      required: true,
      options: [
        { label: '少于1个月', value: 'less_than_1m' },
        { label: '1-3个月', value: '1m_to_3m' },
        { label: '3-6个月', value: '3m_to_6m' },
        { label: '6-12个月', value: '6m_to_12m' },
        { label: '超过1年', value: 'more_than_1y' },
      ],
      description: '请选择您使用该产品的时长',
    },
    {
      key: 'liked_features',
      label: '喜欢的功能',
      type: 'array',
      required: false,
      options: [
        { label: '界面设计', value: 'ui_design' },
        { label: '性能表现', value: 'performance' },
        { label: '功能丰富', value: 'features' },
        { label: '易用性', value: 'usability' },
        { label: '客户服务', value: 'customer_service' },
        { label: '价格合理', value: 'price' },
      ],
      validators: {
        maxLength: 3,
      },
      description: '最多选择3项',
    },
    {
      key: 'feedback',
      label: '详细反馈',
      type: 'textarea',
      required: true,
      placeholder: '请详细描述您的使用体验和建议',
      validators: {
        minLength: 10,
        maxLength: 1000,
      },
      description: '至少输入10个字符',
    },
    {
      key: 'would_recommend',
      label: '是否愿意推荐',
      type: 'boolean',
      required: true,
      description: '您是否愿意向朋友推荐此产品',
    },
  ],
};

/**
 * 示例3: 活动报名表
 * 展示各种字段类型的组合使用
 */
export const eventRegistrationSchema: FormSchema = {
  version: 1,
  fields: [
    {
      key: 'full_name',
      label: '姓名',
      type: 'string',
      required: true,
      placeholder: '请输入您的姓名',
      validators: {
        minLength: 2,
        maxLength: 50,
      },
    },
    {
      key: 'company',
      label: '公司名称',
      type: 'string',
      required: false,
      placeholder: '请输入公司名称',
    },
    {
      key: 'job_title',
      label: '职位',
      type: 'select',
      required: true,
      options: [
        { label: '开发人员', value: 'developer' },
        { label: '产品经理', value: 'pm' },
        { label: '设计师', value: 'designer' },
        { label: '测试工程师', value: 'tester' },
        { label: '运维工程师', value: 'devops' },
        { label: '其他', value: 'other' },
      ],
    },
    {
      key: 'experience_years',
      label: '工作年限',
      type: 'number',
      required: true,
      validators: {
        min: 0,
        max: 50,
      },
      description: '请输入您的工作年限',
    },
    {
      key: 'dietary_requirements',
      label: '饮食要求',
      type: 'array',
      required: false,
      options: [
        { label: '素食', value: 'vegetarian' },
        { label: '清真', value: 'halal' },
        { label: '无麸质', value: 'gluten_free' },
        { label: '无坚果', value: 'nut_free' },
        { label: '无乳制品', value: 'dairy_free' },
      ],
      description: '请选择您的饮食要求（可多选）',
    },
    {
      key: 'need_accommodation',
      label: '需要住宿',
      type: 'boolean',
      required: true,
      defaultValue: false,
      description: '是否需要安排住宿',
    },
    {
      key: 'special_requests',
      label: '特殊需求',
      type: 'textarea',
      required: false,
      placeholder: '如有特殊需求请在此说明',
      validators: {
        maxLength: 500,
      },
    },
  ],
};

/**
 * 示例4: 项目需求收集表
 * 展示业务场景下的复杂表单
 */
export const projectRequirementSchema: FormSchema = {
  version: 1,
  fields: [
    {
      key: 'project_name',
      label: '项目名称',
      type: 'string',
      required: true,
      placeholder: '请输入项目名称',
      validators: {
        minLength: 3,
        maxLength: 100,
      },
    },
    {
      key: 'priority',
      label: '优先级',
      type: 'select',
      required: true,
      options: [
        { label: '紧急', value: 'urgent' },
        { label: '高', value: 'high' },
        { label: '中', value: 'medium' },
        { label: '低', value: 'low' },
      ],
      description: '请选择项目优先级',
    },
    {
      key: 'expected_duration',
      label: '预期工期（天）',
      type: 'number',
      required: true,
      validators: {
        min: 1,
        max: 365,
      },
    },
    {
      key: 'budget_range',
      label: '预算范围',
      type: 'select',
      required: true,
      options: [
        { label: '5万以下', value: 'under_50k' },
        { label: '5-10万', value: '50k_to_100k' },
        { label: '10-30万', value: '100k_to_300k' },
        { label: '30-50万', value: '300k_to_500k' },
        { label: '50万以上', value: 'above_500k' },
      ],
    },
    {
      key: 'required_skills',
      label: '所需技能',
      type: 'array',
      required: true,
      options: [
        { label: '前端开发', value: 'frontend' },
        { label: '后端开发', value: 'backend' },
        { label: '移动端开发', value: 'mobile' },
        { label: 'UI/UX设计', value: 'design' },
        { label: '数据分析', value: 'data_analysis' },
        { label: '人工智能', value: 'ai' },
        { label: '云计算', value: 'cloud' },
        { label: 'DevOps', value: 'devops' },
      ],
      validators: {
        minLength: 1,
        maxLength: 5,
      },
      description: '请选择项目所需技能（至少1项，最多5项）',
    },
    {
      key: 'project_description',
      label: '项目描述',
      type: 'textarea',
      required: true,
      placeholder: '请详细描述项目背景、目标和需求',
      validators: {
        minLength: 50,
        maxLength: 2000,
      },
      description: '至少输入50个字符',
    },
    {
      key: 'is_confidential',
      label: '是否涉密',
      type: 'boolean',
      required: true,
      defaultValue: false,
      description: '该项目是否涉及商业机密',
    },
  ],
};

/**
 * 示例5: 问卷调查表
 * 展示多选题、评分等调查场景
 */
export const surveySchema: FormSchema = {
  version: 1,
  fields: [
    {
      key: 'age_group',
      label: '年龄段',
      type: 'select',
      required: true,
      options: [
        { label: '18岁以下', value: 'under_18' },
        { label: '18-25岁', value: '18_to_25' },
        { label: '26-35岁', value: '26_to_35' },
        { label: '36-45岁', value: '36_to_45' },
        { label: '46-60岁', value: '46_to_60' },
        { label: '60岁以上', value: 'above_60' },
      ],
    },
    {
      key: 'education',
      label: '教育程度',
      type: 'select',
      required: true,
      options: [
        { label: '高中及以下', value: 'high_school' },
        { label: '大专', value: 'college' },
        { label: '本科', value: 'bachelor' },
        { label: '硕士', value: 'master' },
        { label: '博士及以上', value: 'phd' },
      ],
    },
    {
      key: 'interests',
      label: '兴趣爱好',
      type: 'array',
      required: true,
      options: [
        { label: '阅读', value: 'reading' },
        { label: '运动', value: 'sports' },
        { label: '音乐', value: 'music' },
        { label: '电影', value: 'movies' },
        { label: '旅游', value: 'travel' },
        { label: '美食', value: 'food' },
        { label: '游戏', value: 'gaming' },
        { label: '摄影', value: 'photography' },
      ],
      validators: {
        minLength: 1,
        maxLength: 4,
      },
      description: '请选择您的兴趣爱好（最多4项）',
    },
    {
      key: 'usage_frequency',
      label: '使用频率',
      type: 'select',
      required: true,
      options: [
        { label: '每天', value: 'daily' },
        { label: '每周几次', value: 'weekly' },
        { label: '每月几次', value: 'monthly' },
        { label: '偶尔', value: 'occasionally' },
        { label: '从不', value: 'never' },
      ],
      description: '您使用我们产品的频率',
    },
    {
      key: 'satisfaction_score',
      label: '满意度评分（1-10分）',
      type: 'number',
      required: true,
      validators: {
        min: 1,
        max: 10,
      },
    },
    {
      key: 'would_recommend',
      label: '是否愿意推荐给他人',
      type: 'boolean',
      required: true,
    },
    {
      key: 'suggestions',
      label: '改进建议',
      type: 'textarea',
      required: false,
      placeholder: '请留下您宝贵的意见和建议',
      validators: {
        maxLength: 500,
      },
    },
  ],
};

/**
 * 所有示例Schema列表
 */
export const schemaExamples = [
  {
    name: '用户信息登记表',
    description: '收集用户基本信息，包含姓名、年龄、性别、联系方式等字段',
    schema: userInfoSchema,
  },
  {
    name: '产品反馈表单',
    description: '收集用户对产品的反馈和评价，包含评分、多选和文本反馈',
    schema: productFeedbackSchema,
  },
  {
    name: '活动报名表',
    description: '活动报名登记，包含个人信息、职位、饮食要求等',
    schema: eventRegistrationSchema,
  },
  {
    name: '项目需求收集表',
    description: '项目需求收集，包含优先级、预算、工期、所需技能等',
    schema: projectRequirementSchema,
  },
  {
    name: '问卷调查表',
    description: '用户满意度调查，包含年龄、教育程度、兴趣爱好等',
    schema: surveySchema,
  },
];
