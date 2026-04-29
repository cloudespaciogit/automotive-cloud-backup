import { LightningElement, api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { getBarcodeScanner } from 'lightning/mobileCapabilities';
import { OmniscriptBaseMixin } from 'omnistudio/omniscriptBaseMixin';
import { getDataHandler } from "omnistudio/utility";
import { label , returnScannerSuccess,ToastLabel,returnScannerError} from "./util";



// eslint-disable-next-line @lwc/lwc/no-leading-uppercase-api-name
export default class AssetBarcodeScanner extends OmniscriptBaseMixin(LightningElement) {

    /*Lables*/
    ProductCode = 'Product Code';
    EnterProductCode = 'Enter Product Code…';

    /*Variables*/
    utilLabel = label;
    ToastLabel = ToastLabel;
    myScanner;
    textFieldValue;
    myData;
    scanButtonDisabled = false;
    _omniJsonData;
    productDetails;
    ProdName;
    ProdDescription;
    ProdImg;
    fetchedProdData;
    showError;
    isSearch = true;
    showDropdown = false;
    selectedProduct;
    singleSearch = false;
    @api scannedBarcode = '';
    @api inputField;
    @api ScanOptions;
  



    /**
     *  When component is initialized, detect whether to enable Scan button
     */
    connectedCallback() {
       
        if(this.omniJsonData.ProductDetails === "" && this.omniJsonData.scanLoad === true){
            this.showError =true;        
        }
        this.myScanner = getBarcodeScanner();
        this._omniJsonData = this.omniJsonData;
        if (this.omniJsonData.ProductDetails != null && this.omniJsonData.ProductDetails !== "" && this.omniJsonData.scanLoad === true) {
            this.isSearch=false;
            this.selectedProduct = this.omniJsonData.ProductDetails;
            this.myData = this.omniJsonData.SearchAttribute;
        }else{
            this.omniApplyCallResp({
                scanLoad: true,
                ProductDetails: ""
            });
        }

        if (this.myScanner == null || !this.myScanner.isAvailable())
            this.scanButtonDisabled = true;

       
    }


    /**
     * When user enter code manually then it update that code back to omiscript data JSON
     * @param {*} event 
     */
    handleInputChange(event) {

        this.myData = event.target.value;
        let ProductCode = {
            "SearchAttribute": this.myData
        };
        this.omniUpdateDataJson(ProductCode, true);

    }

    /**
     * Handle The Product Code Scan Event
     * @param {*} event 
     */
    handleBeginScanClick() {
        // Reset scannedBarcode to empty string before starting new scan

        // eslint-disable-next-line @lwc/lwc/no-api-reassignments
        this.scannedBarcode = '';
        this.singleSearch = true;
        // Make sure BarcodeScanner is available before trying to use it
        if (this.myScanner != null && this.myScanner.isAvailable()) {
            const scanningOptions = {
                barcodeTypes: [
                    this.myScanner.barcodeTypes.CODE_128,
                    this.myScanner.barcodeTypes.CODE_39,
                    this.myScanner.barcodeTypes.CODE_93,
                    this.myScanner.barcodeTypes.DATA_MATRIX,
                    this.myScanner.barcodeTypes.EAN_13,
                    this.myScanner.barcodeTypes.EAN_8,
                    this.myScanner.barcodeTypes.ITF,
                    this.myScanner.barcodeTypes.PDF_417,
                    this.myScanner.barcodeTypes.QR,
                    this.myScanner.barcodeTypes.UPC_A,
                    this.myScanner.barcodeTypes.UPC_E
                ]
            };
            this.myScanner
                .beginCapture(scanningOptions)
                .then((result) => {
                    // Here, we just updating the scanned code back to omniscript data JSON
                    // eslint-disable-next-line @lwc/lwc/no-api-reassignments
                    this.scannedBarcode = result.value;
                    this.myData = result.value;
                    let myData1 = {

                        "SearchAttribute": this.myData

                    };
                    this.omniUpdateDataJson(myData1, true);
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: this.ToastLabel.SCANSUCCESSTITLE,
                            message: returnScannerSuccess(this.myData),
                            variant: this.ToastLabel.SUCCESSVARIANT
                        })
                    );
                    this.callDataRaptor();
                })
                .catch((error) => {
                    // Handle cancellation and unexpected errors here
                    if (error.code === this.utilLabel.USER_DISMISSED) {
                        const msg = this.ToastLabel.USERCANCELEDERRORMSG;
                        this.errorToastEvent(msg);

                    } else {
                        const msg = returnScannerError(error);
                        this.errorToastEvent(msg);
                    }
 
                })
                .finally(() => {
                    // Clean up by ending capture,
                    this.myScanner.endCapture();
                });
        } else {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: this.ToastLabel.SCANNOTAVAILABLEERRORTITLE,
                    message:  this.ToastLabel.SCANNOTAVAILABLEERRORMSG,
                    variant: this.ToastLabel.ERRORVARIANT
                })
            );
        }
    }


    /**
     * To Call DR-Extract - Extract the Product Information 
     */
    callDataRaptor(event) {
        let DRName = "DREXGetProductInfo";

        if (this.singleSearch !== true) {
            this.fetchedProdData = null;
            this.myData = event.target.value;
            this.showDropdown = false;
        }
        if( this.singleSearch === true){
            DRName = "DREXGetProductInfoUsingScanner";
        }
        
        if (this.myData !== null && this.myData !== "" ) {

            let datasourcedef = JSON.stringify({
                "type": "dataraptor",
                "value": {
                    "bundleName": DRName,
                    "inputMap": {
                        "ProductCode": this.myData

                    }
                }
            })

            
            getDataHandler(datasourcedef).then(data => {

                this.productDetails = JSON.parse(data);
                this.fetchedProdData = this.productDetails[0].ProdDetails;
                if (this.fetchedProdData != null && this.fetchedProdData !== "" && this.fetchedProdData[0].ProductName !== "" && this.fetchedProdData[0].ProductName !== "Undefined") {
                    if (this.singleSearch === true) {
                        this.showError = false;
                        this.selectedProduct = this.fetchedProdData[0];
                        this.omniApplyCallResp({
                            ProductDetails: this.selectedProduct
                        });
                    } else {
                        this.showError = false;
                        this.showDropdown = true;
                    }

                } else {
                    this.showError = true;
                    this.showDropdown = false;
                }


            }).catch(error => {
                console.log(`Error => ${JSON.stringify(error)}`);
            });
        } else { this.showError = false }
        }



    optionsClickHandler(event) {
        this.isSearch = false;
        this.showDropdown = false;
        let selectedId = event.target.closest('li').dataset.value;
        this.fetchedProdData.forEach((item) => {
            if (item.ProductIdSF === selectedId) {
                this.selectedProduct = item;
                
            }

        });
        this.omniApplyCallResp({
            ProductDetails: this.selectedProduct
        });

    }

    removeRecordOnLookup() {
        this.isSearch = true;
        this.selectedProduct = null;
        this.omniApplyCallResp({
            ProductDetails: ""
        });
    }
    /**
     * To Show Toast Event
     * @param {*} msg 
     */
    errorToastEvent(msg) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: this.ToastLabel.SCANERROR,
                message: msg,
                variant: this.ToastLabel.ERRORVARIANT,
                mode: this.ToastLabel.STICKYMODE
            })
        );

    }

}