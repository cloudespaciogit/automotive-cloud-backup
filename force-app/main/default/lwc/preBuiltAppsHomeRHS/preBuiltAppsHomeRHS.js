import { LightningElement , api } from 'lwc';
import getFlowDefinitionViewList from '@salesforce/apex/GetRecordId.getFlowDefinitionView'
import getDPEDefinition from '@salesforce/apex/GetRecordId.getDPEDefinition'
import getContactList from '@salesforce/apex/GetRecordId.getContact'

export default class PreBuiltAppsHome extends LightningElement {
    @api welcome_text = "Learn About and Install the Automotive Cloud Pre-Built Assets";
    @api app_description = "";
    @api no_flow_definition = false;

    @api flowDefinitionId = "";
    @api no_contact = false;
    @api no_dpe_definition = false;
    @api dpeDefinitionId = "";

    contactId;
    connectedCallback() {


        getFlowDefinitionViewList()
        .then(result => {

            if (result.length) {
                this.no_flow_definition = false;
                this.flowDefinitionId = result[0].ActiveVersionId;
                this.flowDefinitionId = "/builder_platform_interaction/flowBuilder.app?flowId="+result[0].ActiveVersionId;
            } else {
                this.no_flow_definition = true;
                this.flowDefinitionId = ""
            }
        })

        getDPEDefinition()
        .then(result => {
            if (result.length) {
                this.no_dpe_definition = false;
                this.dpeDefinitionId = result[0].Id;
                this.dpeDefinitionURL = "/builder_industries_dataprocessingengine/dataProcessingEngine.app?dataProcessingEngineId="+result[0].Id;
            } else {
                this.no_dpe_definition = true;
                this.dpeDefinitionURL = ""
            }
        })
        getContactList()
        .then(result => {
            console.log("Contact from getContactList", result);
            if (result.length) {
                this.no_contact = false;
                this.contactId = result[0].Id;
            } else {
                this.no_contact = true;
                this.contactId = ""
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