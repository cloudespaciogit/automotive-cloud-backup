import { LightningElement , api } from 'lwc';


export default class AdminHome extends LightningElement {
    @api welcome_text = "Explore these artefacts to get enabled on Automotive Cloud";
    @api app_description = "";
    @api help_heading = "Help Content";
    @api trailhead_heading = "Trailhead Modules";
    @api video_heading = "Videos";


    @api value = false;
    get pass_false() {
        return false;
    }

    get pass_true() {
        return true;
    }
}