import {createSSRApp} from "vue";
import App from "./App.vue";
import Store from "@/store";
import 'uno.css';
import '@/styles/animation.css';


export const createApp = () => {
    const app = createSSRApp(App);

    app.use(Store);
    return {app};
}
