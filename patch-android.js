// Adds the PhoneAlarm plugin + permissions to the generated Android project.
const fs=require('fs'),path=require('path');
const pkgDir='android/app/src/main/java/com/myplanner/app';
fs.mkdirSync(pkgDir,{recursive:true});
fs.writeFileSync(path.join(pkgDir,'PhoneAlarmPlugin.java'),`package com.myplanner.app;
import android.content.Intent;
import android.provider.AlarmClock;
import java.util.ArrayList;
import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "PhoneAlarm")
public class PhoneAlarmPlugin extends Plugin {
  @PluginMethod
  public void setAlarm(PluginCall call) {
    try {
      Intent i = new Intent(AlarmClock.ACTION_SET_ALARM);
      i.putExtra(AlarmClock.EXTRA_HOUR, call.getInt("hour", 7));
      i.putExtra(AlarmClock.EXTRA_MINUTES, call.getInt("minutes", 0));
      i.putExtra(AlarmClock.EXTRA_MESSAGE, call.getString("label", ""));
      i.putExtra(AlarmClock.EXTRA_SKIP_UI, true);
      JSArray d = call.getArray("days");
      if (d != null && d.length() > 0) {
        ArrayList<Integer> list = new ArrayList<>();
        for (int k = 0; k < d.length(); k++) list.add(d.getInt(k));
        i.putExtra(AlarmClock.EXTRA_DAYS, list);
      }
      i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      getContext().startActivity(i);
      call.resolve();
    } catch (Exception e) {
      call.reject(String.valueOf(e.getMessage()));
    }
  }

  @PluginMethod
  public void showAlarms(PluginCall call) {
    try {
      Intent i = new Intent(AlarmClock.ACTION_SHOW_ALARMS);
      i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      getContext().startActivity(i);
      call.resolve();
    } catch (Exception e) {
      call.reject(String.valueOf(e.getMessage()));
    }
  }
}
`);
fs.writeFileSync(path.join(pkgDir,'MainActivity.java'),`package com.myplanner.app;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(PhoneAlarmPlugin.class);
    super.onCreate(savedInstanceState);
  }
}
`);
const mf='android/app/src/main/AndroidManifest.xml';
let x=fs.readFileSync(mf,'utf8');
for(const p of ['com.android.alarm.permission.SET_ALARM','android.permission.POST_NOTIFICATIONS','android.permission.USE_BIOMETRIC'])
  if(!x.includes(p))x=x.replace('</manifest>',`    <uses-permission android:name="${p}" />\n</manifest>`);
fs.writeFileSync(mf,x);
console.log('Android project patched');
