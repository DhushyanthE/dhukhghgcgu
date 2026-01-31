import React from 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      // Allow any HTML element with any attributes
      [elemName: string]: any;
    }
    
    // Add more specific element interfaces if needed
    interface Element extends React.ReactElement<any, any> {}
    interface ElementClass extends React.Component<any> {}
    interface ElementAttributesProperty { props: {}; }
    interface ElementChildrenAttribute { children: {}; }
  }
}