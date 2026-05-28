// Re-export the native module. On web, it will be resolved to SafUtilsModule.web.ts
// and on native platforms to SafUtilsModule.ts
export { default } from './src/SafUtilsModule';
export * from './src/SafUtils.types';
