/* eslint-disable @typescript-eslint/no-explicit-any */
declare module "react-quill" {
  import { ReactQuillProps } from "react-quill";
  import * as React from "react";

  export interface ReactQuillProps {
    id?: string;
    className?: string;
    theme?: string;
    modules?: any;
    formats?: string[];
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    readOnly?: boolean;
    onChange?: (content: string) => void;
    onChangeSelection?: (range: Range, source: string, editor: any) => void;
    onFocus?: (range: Range, source: string, editor: any) => void;
    onBlur?: (previousRange: Range, source: string, editor: any) => void;
    onKeyPress?: (event: any) => void;
    onKeyDown?: (event: any) => void;
    onKeyUp?: (event: any) => void;
    preserveWhitespace?: boolean;
    style?: React.CSSProperties;
  }

  interface Range {
    index: number;
    length: number;
  }

  const ReactQuill: React.ForwardRefExoticComponent<
    ReactQuillProps & React.RefAttributes<any>
  >;

  export default ReactQuill;
}
