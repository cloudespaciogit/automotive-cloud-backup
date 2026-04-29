import { LightningElement , api } from 'lwc';


export default class AdminHomeRHS extends LightningElement {
    @api welcome_text = "";
    @api app_description = "";
    
    get pass_false() {
        return false;
    }

    get pass_true() {
        return true;
    }
}