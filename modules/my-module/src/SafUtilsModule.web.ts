import { registerWebModule, NativeModule } from 'expo';

// SafUtilsModule is not available on the web platform.
class SafUtilsModule extends NativeModule<{}> {}

export default registerWebModule(SafUtilsModule, 'SafUtilsModule');
