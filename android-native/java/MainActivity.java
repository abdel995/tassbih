package com.noor.tasbih;

import android.os.Bundle;
import android.view.KeyEvent;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NoorNativePlugin.class); // يجب قبل super.onCreate
        super.onCreate(savedInstanceState);
    }

    /** عند تفعيل العدّ بأزرار الصوت: الضغطة تُحتسب تسبيحة ولا تغيّر مستوى الصوت. */
    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        int code = event.getKeyCode();
        if ((code == KeyEvent.KEYCODE_VOLUME_UP || code == KeyEvent.KEYCODE_VOLUME_DOWN) && NoorNativePlugin.volumeEnabled) {
            if (event.getAction() == KeyEvent.ACTION_DOWN && event.getRepeatCount() == 0) {
                if (!NoorNativePlugin.fireVolume(code == KeyEvent.KEYCODE_VOLUME_UP)) return super.dispatchKeyEvent(event);
            }
            return true;
        }
        return super.dispatchKeyEvent(event);
    }
}
