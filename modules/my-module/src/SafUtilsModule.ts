import { NativeModule, requireNativeModule } from 'expo';

declare class SafUtilsModule extends NativeModule<{}> {
  getModificationTime(uriString: string): Promise<number>;
}

export default requireNativeModule<SafUtilsModule>('SafUtils');
