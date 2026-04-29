import { LightningElement , api } from 'lwc';


export default class AdminHome extends LightningElement {
    @api welcome_text = "Learn About and Set Up Automotive Cloud Features";
    @api app_description = "";
    
    get pass_false() {
        return false;
    }

    get pass_true() {
        return true;
    }
}