import { LightningElement , api } from 'lwc';
import getVehicleSch from '@salesforce/apex/GetRecordId.getVehicleSch'

export default class AdminHomeLHS extends LightningElement {
    @api welcome_text = "Learn About and Set Up Automotive Cloud Features";
    @api app_description = "";
    
    @api no_vehiclesch = false;


    vehicleSchId;
    connectedCallback() {

        getVehicleSch()
        .then(result => {
            console.log("VehicleId from getVehicleSch", result);
            if (result.length) {
                this.vehicleSchId = result[0].Id;
            } else {
                this.no_vehiclesch = true;
                this.vehicleSchId = ""
            }
        })
    }

    get pass_false() {
        return false;
    }

    get pass_true() {
        return true;
    }
}