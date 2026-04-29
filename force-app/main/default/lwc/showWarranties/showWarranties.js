import { LightningElement } from 'lwc';
import { cloneDeep } from "omnistudio/lodash";
import { OmniscriptBaseMixin } from 'omnistudio/omniscriptBaseMixin';
import { getDataHandler } from "omnistudio/utility";
import { label, merge, dateIsValid, installationDateError, invalidStartDate, blankStartDateError, invalidDateFormatError } from "./util";




const stdCols = [

      { "label": "Product Name", "fieldName": "CoveredProductName", "type": "text", "searchable": true },
      { "label": "Warranty Type", "fieldName": "WarrantyType", "type": "text", "searchable": true },
      { "label": "Warranty Term Name", "fieldName": "ProductWarrantyTermName", "type": "text", "searchable": true },
      { "label": "Start Date", "fieldName": "StartDate", "type": "text", "visible": false },
      { "label": "Warranty Start Date", "fieldName": "WarrantyStartDate", "type": "Date" },
      { "label": "Warranty End Date", "fieldName": "WarrantyEndDate", "type": "Date" }
];

const extCols = [

      { "label": "Product Name", "fieldName": "CoveredProductName", "type": "text", "searchable": true },
      { "label": "Warranty Type", "fieldName": "WarrantyType", "type": "text", "searchable": true },
      { "label": "Warranty Term Name", "fieldName": "ProductWarrantyTermName", "type": "text", "searchable": true },
      { "label": "Start Date", "fieldName": "StartDate", "type": "text", "visible": false },
      { "label": "Warranty Start Date", "fieldName": "WarrantyStartDate", "type": "Date", "editable": true },
      { "label": "Warranty End Date", "fieldName": "WarrantyEndDate", "type": "Date" }
];

export default class showWarranties extends OmniscriptBaseMixin(LightningElement) {


      utilLabel = label;
      columns;
      isStandard;
      type;
      installDate;
      purchaseDate;
      showDateError = false;
      showStartDateError = false;
      showFormatDateError = false;
      userSelectable = true;
      isSelectTableError = false;
      showError = false;
      showWarning = false;
      title = '';
      errorWarrantyTerm = '';
      errorOtherWarrantyTerms = '';
      formatErrorOtherWarrantyTerms = '';
      selectedErrorWarrantyTerms = '';
      errorOtherWarrantyStartDate = '';
      data = [];
      selectedRows = [];
      selectedRecords = [];
      installationDateError = '';
      invalidStartDateError = '';
      blankStartDateError = '';
      invalidDateFormatError = '';
      noWarrantiesSelected = false;
      tempflag = '';

      /**
       * Initialize Data And Events
       */
      connectedCallback() {

            this.type = this.omniJsonDef.name;
            this.installDate = this.omniJsonData.EnterProductDetails.InstallDate;
            this.purchaseDate = this.omniJsonData.EnterProductDetails.PurchaseDate;
            if (this.type === this.utilLabel.STANDARDTYPE) {
                  this.standardTableSetup();
            } else {
                  this.extendedTableSetup();
            }

      }

      /**
      * Setup method Standard warranty Data table 
      */
      standardTableSetup() {
            this.columns = stdCols;
            this.isStandardTableError = false;
            this.isStandard = true;
            this.title = this.utilLabel.STANDARDTABLETITILE;
            if (this.omniJsonData.StandardWarrantyTerm === null || this.omniJsonData.StandardWarrantyTerm === "") {
        
                  this.data = null;
            
                  if(this.omniJsonData.OtherWarrantyTerm !== null && this.omniJsonData.OtherWarrantyTerm !== ""){
                      if((this.omniJsonData.SelectedOtherWarrantyTerm === "" || this.omniJsonData.SelectedOtherWarrantyTerm === null || 
                      this.omniJsonData.SelectedOtherWarrantyTerm === undefined || this.omniJsonData.SelectedOtherWarrantyTerm.length === 0)){
            
                         this.noWarrantiesSelected = true; 

                       } 
                  }

            } else {

                  this.data = this.omniJsonData.StandardWarrantyTerm;
                  this.userSelectable = false;
                  this.data.forEach((item) => {
                        if ((this.installDate === '' || this.installDate == null) && item.StartDate === this.utilLabel.INSTALLDATE) {
                              this.showError = true;

                              this.installationDateError = installationDateError(this.errorWarrantyTerm);
                              this.isStandardTableError = true;

                              this.errorWarrantyTerm += item.ProductWarrantyTermName + ' ,';
                        }

                        if (item.StartDate !== this.utilLabel.INSTALLDATE && item.StartDate !== this.utilLabel.PURCHASEDATE) {
                              let flag = false;
                              this.showDateError = true;
                              this.isStandardTableError = true;
                              flag = this.errorOtherWarrantyTerms.includes(item.ProductWarrantyTermName);

                              if (flag === false)
                                    this.errorOtherWarrantyTerms += item.StartDate + ' ,';

                        }

                  });

                  this.errorWarrantyTerm = this.errorWarrantyTerm.replace(/,\s*$/, "");
                  this.errorOtherWarrantyTerms = this.errorOtherWarrantyTerms.replace(/,\s*$/, "");
                  this.updateErrorMessage();

            }
           
            this.omniApplyCallResp({
                  isStandardTableError: this.isStandardTableError,
                 isnoWarrantiesSelected: this.noWarrantiesSelected
            });
      }
      /**
       * Setup method Extended warranty Data table 
       */
      extendedTableSetup() {
            this.isStandard = false;
            this.columns = extCols;
            this.title = this.utilLabel.EXTENDEDTABLETITLE;
            if (this.omniJsonData.OtherWarrantyTerm === null || this.omniJsonData.OtherWarrantyTerm === "") {
                  this.data = null;
            } else {
                  this.data = this.omniJsonData.OtherWarrantyTerm;
                  if ((this.omniJsonData.isStandardTableError === true || this.omniJsonData.isStandardTableError === false) && this.omniJsonData.SelectedOtherWarrantyTerm !== null) {
                        this.restoreDataList();
                        if (this.selectedRecords !== null && this.selectedRecords !== "" && typeof this.selectedRecords !== "undefined") {
                              this.selectedRecords.forEach((item) => {
                                    this.installDateValidation(item);
                              });
                        }
                        this.errorWarrantyTerm = this.errorWarrantyTerm.replace(/,\s*$/, "");
                        this.errorOtherWarrantyStartDate = this.errorOtherWarrantyStartDate.replace(/,\s*$/, "");
                        this.formatErrorOtherWarrantyTerms = this.formatErrorOtherWarrantyTerms.replace(/,\s*$/, "");
                        this.updateErrorMessage();
                  }
                  
                  
            }
      }

      /**
       * Restore the selection. We need to merge the lists as there is seperate attribute for selected items
       */
      restoreDataList() {
            let restoredList = cloneDeep(this.omniJsonData.SelectedOtherWarrantyTerm);
            this.selectedRecords = restoredList;
            if(this.restoredList !== undefined){
            this.handleNoWarrantiesSelected(this.restoredList);}
            this.omniApplyCallResp({
                  SelectedOtherWarrantyTerm: this.restoredList
            });

            if (restoredList !== null && restoredList !== "" && typeof restoredList !== "undefined") {
                  this.data = merge(
                        this.data,
                        restoredList,
                        this.utilLabel.UNIQUERECORDKEY
                  );
            }
      }

      /**
       * Handle Select Event On DataTable
       */
      handleSelect(event) {
            if (this.isStandard === false) {
                  if (event.detail.result === "all" && this.data !== null) {
                        this.handleSelectAll();
                  } else if (event.detail.result === "none" && this.data !== null) {
                        this.handleSelectNone();
                  } else if (this.data !== null) {
                        let selectedItem = event.detail.result;
                        if (selectedItem.selectrow === false) {
                              this.handleSingleDeselect(selectedItem);

                        } else {
                              this.handleSingleSelect(selectedItem);

                        }
                  }
                  
                  this.errorWarrantyTerm = this.errorWarrantyTerm.replace(/,\s*$/, "");
                  this.errorOtherWarrantyStartDate = this.errorOtherWarrantyStartDate.replace(/,\s*$/, "");
                  this.formatErrorOtherWarrantyTerms = this.formatErrorOtherWarrantyTerms.replace(/,\s*$/, "");
                  this.updateErrorMessage();
                  this.selectedRecords = this.selectedRecords.map((row) => ({
                        ...row,
                        vlcSelected: true
                  }));

                  this.omniApplyCallResp({
                        SelectedOtherWarrantyTerm: this.selectedRecords,
                        isSelectTableError: this.isSelectTableError,
                        isnoWarrantiesSelected: this.noWarrantiesSelected,
                        flag:this.tempflag
                  });

            }
      }//handleSelect

      /**
       * Handle Select All Event On DataTable
       */
      handleSelectAll() {
            this.errorOtherWarrantyStartDate = '';
            this.selectedRec = [];
            this.selectedRecords = [];
            this.selectedRec = cloneDeep(this.data);
            this.selectedRec.forEach((item) => {
                  this.installDateValidation(item);
                  item.selectrow = true;
                  this.handleNoWarrantiesSelected(item);
                  this.selectedRecords.push(item);
            });
            this.data = this.selectedRecords;

      }//handleSelectAll

      /**
       * Handle Select None Event On DataTable
       */
      handleSelectNone() {
            this.selectedRecords = [];
            this.showError = false;
            this.showWarning = false;
            this.isSelectTableError = false;
            this.showDateError = false;
            this.errorWarrantyTerm = '';
            this.errorOtherWarrantyTerms = '';
            this.selectedErrorWarrantyTerms = '';
            this.showStartDateError = false;
            this.errorOtherWarrantyStartDate = '';
            this.showFormatDateError = false;
            this.formatErrorOtherWarrantyTerms = '';
           /* if(this.selectedRecords.length === 0 && ((this.omniJsonData.StandardWarrantyTerm === null || this.omniJsonData.StandardWarrantyTerm === "")
            && (this.omniJsonData.OtherWarrantyTerm !== "" && this.omniJsonData.OtherWarrantyTerm !== null))){
                  this.noWarrantiesSelected = true;  
            }*/
      
      }

      /**
       * Handle Single Deselect Event On DataTable
       * @param {*} selectedItem
       */
      handleSingleDeselect(selectedItem) {
            this.showError = false;
            this.showWarning = false;
            this.isSelectTableError = false;
            this.showDateError = false;
            this.errorWarrantyTerm = '';
            this.errorOtherWarrantyTerms = '';
            this.showStartDateError = false;
            this.errorOtherWarrantyStartDate = '';
            this.selectedRecords = this.selectedRecords.filter(
                  (item) =>
                        item[this.utilLabel.UNIQUERECORDKEY] !==
                        selectedItem[this.utilLabel.UNIQUERECORDKEY]
            );
            if(this.selectedRecords.length === 0 && ((this.omniJsonData.StandardWarrantyTerm === null|| this.omniJsonData.StandardWarrantyTerm === "")
             && (this.omniJsonData.OtherWarrantyTerm !== "" && this.omniJsonData.OtherWarrantyTerm !== null))){
                  this.tempflag = 'noerror';
                  this.noWarrantiesSelected = true;  
            }

             this.selectedRecords.forEach((item) => {
                  this.installDateValidation(item);
            });
      }//HandleSingleDeselect


      /**
       * Handle Single Select Event On DataTable
       */
      handleSingleSelect(selectedItem) {
      
            if (this.errorOtherWarrantyStartDate !== null && this.errorOtherWarrantyStartDate !== '') {
                  this.errorOtherWarrantyStartDate = this.errorOtherWarrantyStartDate + ' ,';
            }
            this.installDateValidation(selectedItem);
            if(this.selectedRecords === undefined){
                  this.selectedRecords = [];
            }
            this.handleNoWarrantiesSelected(selectedItem);
            this.selectedRecords.push(selectedItem);
            




      }//HandleSingleSelect

      /**
       * Handle Install Date Validation
       * @param {*} item
       */
      installDateValidation(item) {

            if (this.isStandard === true && (this.installDate === '' || this.installDate === null) && item.StartDate === this.utilLabel.INSTALLDATE &&
            (item.WarrantyStartDate === null || item.WarrantyStartDate === "" || typeof item.WarrantyStartDate === "undefined") ) {
                  this.showError = true
                  this.isSelectTableError = true;
                  if (!this.errorWarrantyTerm.includes(item.ProductWarrantyTermName)) {
                        this.errorWarrantyTerm += item.ProductWarrantyTermName + ' ,';
                  }
            }

            if (item.WarrantyStartDate === null || item.WarrantyStartDate === "" || typeof item.WarrantyStartDate === "undefined"){
                  this.showStartDateError = true;
                  this.isSelectTableError = true;
                  if (!this.errorOtherWarrantyStartDate.includes(item.ProductWarrantyTermName))
                        this.errorOtherWarrantyStartDate += item.ProductWarrantyTermName + ' ,';

            }

            if (item.WarrantyStartDate !== null && item.WarrantyStartDate !== "" && typeof item.WarrantyStartDate !== "undefined" && !dateIsValid(item.WarrantyStartDate)) {
                  this.showFormatDateError = true;
                  this.isSelectTableError = true;
                  if (!this.formatErrorOtherWarrantyTerms.includes(item.ProductWarrantyTermName))
                        this.formatErrorOtherWarrantyTerms += item.ProductWarrantyTermName + ' ,';

            }
            this.updateErrorMessage();
          
      }

      /**
       *  Handle Manufacture Date,DeliveryDate etc., Validation
       * @param {*} item 
       */
      otherDateValidation(item) {

            if (item.StartDate !== this.utilLabel.INSTALLDATE && item.StartDate !== this.utilLabel.PURCHASEDATE) {
                  let flag = false;
                  this.showDateError = true;
                  this.isSelectTableError = true;
                  flag = this.selectedErrorWarrantyTerms.includes(item.StartDate);
                  if (flag === false)
                        this.selectedErrorWarrantyTerms += item.StartDate + ', ';

                  this.errorOtherWarrantyTerms = this.selectedErrorWarrantyTerms;
            }
       }

      /**
       *when updating data in cell**/
      tableUpdateHandler(event) {

            const options = {
                  "isDebug": false,
                  "chainable": false,
                  "resetCache": false,
                  "ignoreCache": true,
                  "queueableChainable": false,
                  "useQueueableApexRemoting": false
            }

            let tableData = event.detail.result;
            let executeCall = true;
            let IPResponsedata = '';
            this.errorOtherWarrantyStartDate = '';
            this.showFormatDateError = false;
            this.showStartDateError = false;
            this.formatErrorOtherWarrantyTerms = '';
            this.isSelectTableError = false;

            tableData.forEach(item => {
                  if (item.WarrantyStartDate === null || item.WarrantyStartDate === "" || typeof item.WarrantyStartDate === "undefined") {

                        if (item.selectrow === true) {
                              this.showStartDateError = true;
                              this.isSelectTableError = true;

                              if (!this.errorOtherWarrantyStartDate.includes(item.ProductWarrantyTermName))
                                    this.errorOtherWarrantyStartDate += item.ProductWarrantyTermName + ' ,';
                        } else {
                              if (this.showFormatDateError) {
                                    this.showFormatDateError = true;
                              }
                              else { this.showFormatDateError = false; }


                        }

                  }

                  if (item.WarrantyStartDate !== null && item.WarrantyStartDate !== "" && typeof item.WarrantyStartDate !== "undefined" && !(dateIsValid(item.WarrantyStartDate))) {
                        executeCall = false;
                        this.showFormatDateError = true;
                        if (item.selectrow) {
                              this.isSelectTableError = true;
                        }
                        if (!this.formatErrorOtherWarrantyTerms.includes(item.ProductWarrantyTermName))
                              this.formatErrorOtherWarrantyTerms += item.ProductWarrantyTermName + ' ,';
                  }
                  
            });
            if (!executeCall) {
                  // eslint-disable-next-line array-callback-return
                  tableData.map(el => {
                     delete el.originalIndex;
                  })
                  this.data = tableData;
                  this.selectedRecords = [];
                  this.data.forEach((item) => {
                        if (item.selectrow === true) {
                              this.selectedRecords.push(item);
                        }
                        this.selectedRecords = this.selectedRecords.map((row) => ({
                              ...row,
                              vlcSelected: true
                        }));
                  });
                  this.omniApplyCallResp({
                        OtherWarrantyTerm: tableData,
                        SelectedOtherWarrantyTerm: this.selectedRecords,
                        isSelectTableError: this.isSelectTableError
                  });
            }

            this.errorOtherWarrantyStartDate = this.errorOtherWarrantyStartDate.replace(/,\s*$/, "");
            this.formatErrorOtherWarrantyTerms = this.formatErrorOtherWarrantyTerms.replace(/,\s*$/, "");
            this.updateErrorMessage();
            if (executeCall) {
                  //Calling IntegrationProcedure for the calculation of Warranty End Date
                  let datasourcedef = JSON.stringify({
                        type: 'integrationprocedure',
                        value: {
                              ipMethod: 'ProductRegistration_CalculateAdditionalAssetWarrantyEndDate', //Type_SubType
                              inputMap: { 'OtherWarrantyTerm': tableData },
                              optionsMap: options
                        }
                  })

                  getDataHandler(datasourcedef).then(data => {
                        IPResponsedata = JSON.parse(data);
                        let IPOutput = IPResponsedata.IPResult;
                        // eslint-disable-next-line array-callback-return
                        IPOutput.map(el => {
                              delete el.originalIndex;
                        })
                        this.data = IPOutput;
                        this.selectedRecords = [];
                        this.data.forEach((item) => {
                              if (item.selectrow === true) {
                                    this.selectedRecords.push(item);
                              }
                              this.selectedRecords = this.selectedRecords.map((row) => ({
                                    ...row,
                                    vlcSelected: true
                                    
                              }));
                        });
                        this.omniApplyCallResp({
                              OtherWarrantyTerm: IPOutput,
                              SelectedOtherWarrantyTerm: this.selectedRecords,
                              isSelectTableError: this.isSelectTableError
                        });

                  }).catch(error => {
                        console.error(`Error calling Integration Procedure ==> `, error);
                  });



            }

      }

/**
 * Updates erro message labels 
 */
      updateErrorMessage() {
            this.installationDateError = installationDateError(this.errorWarrantyTerm);
            this.invalidDateFormatError = invalidDateFormatError(this.formatErrorOtherWarrantyTerms);
            this.invalidStartDateError = invalidStartDate(this.errorOtherWarrantyTerms);
            this.blankStartDateError = blankStartDateError(this.errorOtherWarrantyStartDate);
      }


      handleNoWarrantiesSelected(item) {
       
            if ((this.omniJsonData.StandardWarrantyTerm == null || this.omniJsonData.StandardWarrantyTerm == "") && (this.omniJsonData.OtherWarrantyTerm !== "" && this.omniJsonData.OtherWarrantyTerm !== null)){
                  if(item.selectrow == false){
                  this.noWarrantiesSelected = true; 
                    }
                  else{
                        this.noWarrantiesSelected = false;   
                  }
            
            }

      }

}