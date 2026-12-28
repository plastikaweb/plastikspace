import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// With no `catch`: Angular already logs a failed start in the console.
void bootstrapApplication(AppComponent, appConfig);
