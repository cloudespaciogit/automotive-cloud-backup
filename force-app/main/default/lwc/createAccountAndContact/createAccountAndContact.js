import { LightningElement, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { OmniscriptBaseMixin } from 'omnistudio/omniscriptBaseMixin';
import { deleteRecord } from 'lightning/uiRecordApi';
import { label } from './util';
import { getObjectInfo } from 'lightning/uiObjectInfoApi';
import ACCOUNT_OBJECT from '@salesforce/schema/Account';
import CONTACT_OBJECT from '@salesforce/schema/Contact';
export default class CreateAccountAndContact extends OmniscriptBaseMixin(LightningElement) {
    objectName;   
    showError;
    showInfo;
    timeoutId;
    recordID;
    showModal = false;
    utilLabel = label;
    recdata  ;
    recordTypeInfo = '';
    recordTypeId ='';

    @wire(getObjectInfo, { objectApiName: ACCOUNT_OBJECT })
    accountObjectInfo;

    @wire(getObjectInfo, { objectApiName: CONTACT_OBJECT })
    contactObjectInfo; 
    
   /** handleClick To verify the event is triggered for Create Account Or Contact
     * 
     * @param {*} event 
     */
    handleClick(event) {
     
        let Process = event.currentTarget.name;
        let recordTypeData =[];
        if (Process === this.utilLabel.CREATEACCOUNT) {
            recordTypeData = this.accountObjectInfo.data.recordTypeInfos;
            this.objectName = this.utilLabel.ACCOUNT;
            this.showModal = true;
            this.showError = false;
            this.showInfo = false;
        } else if (Process === this.utilLabel.CREATECONTACT) {
            recordTypeData = this.contactObjectInfo.data.recordTypeInfos;
            this.showError = false;
            this.showModal = true;
            this.showInfo = true;
            this.objectName = this.utilLabel.CONTACT;
        }       
        
        this.recordTypeId= Object.keys(recordTypeData).find((rec) => recordTypeData[rec].defaultRecordTypeMapping === true);
             
    }

   
/** handleRecordCreate to handle record creation for Account Or Contact
 * 
 * @param {*} event 
 */
    handleRecordCreate(event) {
        this.recordID = event.detail.id;
        const fields = event.detail.fields;

        if (this.objectName === this.utilLabel.CONTACT  && fields.AccountId.value !== '' && fields.AccountId.value !== null && fields.AccountId !== null && fields.AccountId !== '') {
            this.showError = false;
            this.closeModal();
            this.successToast(event);

        } else if (this.objectName === this.utilLabel.CONTACT ) {
            this.showError = true;
            this.showInfo = false;
        }

        if (this.objectName === this.utilLabel.ACCOUNT) {
            this.closeModal();
            this.successToast(event);
            this.omniApplyCallResp({
                NewAccountId: this.recordID
            });
        }
        if (this.objectName === this.utilLabel.CONTACT) {
            this.omniApplyCallResp({
                NewContactId: this.recordID
                });
        }

    }

    /**
     * closeModal To Hanlde Cancle and Close event on Model
     */
    closeModal() {
        if (this.showError === true && this.recordID !== null && this.recordID !== '' && this.objectName === this.utilLabel.CONTACT) {
            this.delete(this.recordID);
        }
        this.showModal = false;
    }
    /**
     * successToast To show new Record ID 
     * @param {*} event 
     */
    successToast(event) {
        let mes = '';
        if(this.objectName === this.utilLabel.CONTACT){
                if(event.detail.fields.Salutation.value != null){
                mes = event.detail.fields.Salutation.value + ' ';
                }
                if(event.detail.fields.FirstName.value != null){
                    mes = mes + event.detail.fields.FirstName.value;
                }
                mes = mes + event.detail.fields.LastName.value;
         }
        
        const evt = new ShowToastEvent({
            title: this.objectName + ' ' + mes + ' was created.',
           // message: 'Record ID: ' + event.detail.id,
            variant: 'success'
        });
        this.dispatchEvent(evt);
    }

/**
 * delete To delete newly created record on Close and Cancel Event 
 * @param {*} recordId - Newly Created RecordId
 */
    delete(recordId) {
        deleteRecord(recordId)
            .then(() => {
                this.recordID = null;
            })
            .catch(error => {
                console.log('Error -> ', error.body.message);
            });
    }
}